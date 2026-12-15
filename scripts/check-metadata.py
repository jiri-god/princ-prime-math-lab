#!/usr/bin/env python3
"""Check local search and sharing metadata. Add --live to compare deployed bytes."""
import argparse
import datetime
import hashlib
import json
import re
import struct
import sys
import urllib.request
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urldefrag

ROOT = Path(__file__).resolve().parents[1] / 'web'
HOST = 'https://math.princ.biz/'
CREDIT = 'https://creativecommons.org/licenses/by/4.0/'
DATA = 'https://creativecommons.org/publicdomain/zero/1.0/'
CODE = 'https://opensource.org/license/mit'


def require(ok, message):
    if not ok:
        raise ValueError(message)


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.fields, self.links, self.dates = {}, set(), set()
        self.body, self.text = False, []
        self.recording = None
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def save(self, key, value):
        require(key not in self.fields and value and value.strip(), f'duplicate or empty {key}')
        self.fields[key] = value

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'body':
            self.body = True
        if tag == 'a' and 'href' in a:
            self.links.add(urldefrag(urljoin(HOST, a['href']))[0])
        if tag == 'time':
            self.dates.add(a.get('datetime'))
        if not self.body and tag == 'link' and a.get('rel') == 'canonical':
            self.save('canonical', a['href'])
        if not self.body and tag == 'meta':
            name = a.get('name') or a.get('property', '')
            if name == 'description' or name.startswith(('og:', 'twitter:')):
                require(('property' if name.startswith('og:') else 'name') in a, name)
                self.save(name, a['content'])
        if not self.body and (tag == 'title' or
                              (tag == 'script' and a.get('type') == 'application/ld+json')):
            self.recording, self.parts = tag, []

    def handle_data(self, data):
        if self.recording:
            self.parts.append(data)
        elif self.body:
            self.text.append(data)

    def handle_endtag(self, tag):
        if tag == self.recording:
            self.save(tag, ''.join(self.parts).strip())
            self.recording = None


def image_size(data):
    """Read PNG IHDR or a JPEG start-of-frame marker without an imaging dependency."""
    if data.startswith(b'\x89PNG\r\n\x1a\n') and data[12:16] == b'IHDR':
        return 'image/png', struct.unpack_from('>II', data, 16)
    if data.startswith(b'\xff\xd8'):
        pos = 2
        while pos + 4 < len(data) and data[pos] == 255:
            marker = data[pos+1]
            if marker in (192, 193, 194):
                h, w = struct.unpack_from('>HH', data, pos+5)
                return 'image/jpeg', (w, h)
            length = int.from_bytes(data[pos+2:pos+4], 'big')
            require(length >= 2, 'invalid JPEG segment')
            pos += 2 + length
    raise ValueError('missing PNG or JPEG dimensions')


def check_page(page, url, assets):
    f = page.fields
    ld = json.loads(f['script'])
    image = f['og:image']
    require(re.fullmatch(r'share/[\w-]+\.(jpg|png)', image.removeprefix(HOST))
            and image.startswith(HOST), 'expected a local share image')
    path = ROOT / image.removeprefix(HOST)
    mime, dims = image_size(path.read_bytes())
    require(dims == (1200, 630), f'wrong image size {dims}')
    assets[image] = path
    require(ld['@context'] == 'https://schema.org' and ld['url'] == url, 'JSON-LD URL')
    require(ld['image'] == image and ld['description'] == f['description'], 'JSON-LD preview')
    require(ld['author']['name'] and ld['name'], 'author and name')
    published = datetime.date.fromisoformat(ld['datePublished'])
    types = ld['@type'] if isinstance(ld['@type'], list) else [ld['@type']]
    article = 'Article' in types
    if url == HOST + 'prime-bloom.html':
        require(types == ['WebPage'] and ld['@id'] == url and ld['name'] == f['title'],
                'Prime Bloom must identify the exhibit in its WebPage metadata')
        require(image == HOST + 'share/prime-bloom.png' and mime == 'image/png',
                'wrong Prime Bloom preview')
        require(all(number in ' '.join(page.text) for number in ('7,919', '17,387', '17,389')),
                'missing Prime Bloom milestones')
    if article:
        require(ld['headline'] == f['title'] and ld['license'] == CREDIT, 'article title or license')
        require(ld['author']['name'] in ' '.join(page.text), 'missing visible author')
        require(published <= datetime.date.fromisoformat(ld['dateModified'])
                and {ld['datePublished'], ld['dateModified']} <= page.dates, 'article dates')
        require(ld['mainEntityOfPage']['@id'] == url, 'wrong article page')
    if 'ScholarlyArticle' in types:
        require(article and ld.get('creativeWorkStatus'), 'missing research status')
        if 'not peer reviewed' in ld['creativeWorkStatus']:
            require('peer reviewed' in ' '.join(page.text).lower(), 'no visible review status')
    expected = {
        'canonical': url, 'og:url': url, 'og:site_name': 'Princ Prime Math Lab',
        'og:type': 'article' if article else 'website',
        'og:image:type': mime, 'og:image:width': '1200', 'og:image:height': '630',
        'twitter:card': 'summary_large_image', 'twitter:image': image,
        'twitter:image:alt': f['og:image:alt']
    }
    for prefix in ('twitter:', 'og:'):
        for field in ('title', 'description'):
            expected[prefix + field] = f[field]
    for key, value in expected.items():
        require(f[key] == value, 'inconsistent ' + key)
    described = set()
    for part in ld.get('hasPart', []):
        if part['@type'] == 'Dataset':
            require(part['license'] == DATA and part['distribution'] and part['description'],
                    'dataset needs a license, description and files')
            described.update(item['contentUrl'] for item in part['distribution'])
        if part['@type'] == 'SoftwareSourceCode':
            require(part['license'] == CODE and part['codeRepository']
                    and part['programmingLanguage'], 'source code attribution')
            described.add(part['url'])
    for link in described:
        require(link in page.links and link.startswith(HOST)
                and re.fullmatch(r'data/[\w.-]+', link.removeprefix(HOST)), 'missing download ' + link)
        assets[link] = ROOT / link.removeprefix(HOST)
        require(assets[link].is_file(), 'missing file ' + link)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def compare(item):
    url, path = item
    request = urllib.request.Request(url, headers={'User-Agent': 'JGodInternal/qa/1.0',
                                                  'Accept-Encoding': 'identity',
                                                  'Cache-Control': 'no-cache'})
    with urllib.request.build_opener(NoRedirect).open(request, timeout=20) as response:
        require(response.status == 200 and response.read() == path.read_bytes(),
                f'live page or file differs from this checkout at {url}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--live', action='store_true', help='also read the published URLs')
    args = parser.parse_args()
    assets = {HOST + n: ROOT / n for n in ('robots.txt', 'sitemap.xml', 'llms.txt')}
    require('Sitemap: ' + HOST + 'sitemap.xml' in (ROOT / 'robots.txt').read_text(), 'robots.txt')
    locs = [e.text for e in ET.parse(ROOT / 'sitemap.xml').findall('.//{*}loc')]
    guide = Page(ROOT / 'guide.html').links
    llms = (ROOT / 'llms.txt').read_text(encoding='utf-8')
    pages, unique = set(), {k: set() for k in ('title', 'description', 'og:image:alt', 'image bytes')}
    downloads = set()
    for path in sorted(ROOT.glob('*.html')):
        url = HOST if path.name == 'index.html' else HOST + path.name
        try:
            page = Page(path)
            if path.name == 'vrstvy.html':  # Legacy redirect to Layers
                require(page.fields['canonical'] == HOST + 'layers.html', 'wrong redirect canonical')
                continue
            check_page(page, url, assets)
            downloads.update(link for link in page.links if link.startswith(HOST + 'data/'))
            for key, seen in unique.items():
                value = (hashlib.sha256(assets[page.fields['og:image']].read_bytes()).digest()
                         if key == 'image bytes' else page.fields[key])
                require(value not in seen, 'reused ' + key)
                seen.add(value)
            require(url == HOST + 'guide.html' or HOST + path.name in guide, 'missing guide link')
            require(re.search(r'\(' + re.escape(url) + r'[#)]', llms), 'missing llms.txt link')
            pages.add(url)
            assets[url] = path
        except (ValueError, KeyError, OSError, struct.error) as error:
            sys.exit(f'{path.name} — {error}')
    require(downloads <= set(assets), f'data or code without metadata {downloads - set(assets)}')
    require(len(locs) == len(pages) and set(locs) == pages, 'sitemap pages differ from HTML pages')
    print(f'{len(pages)} pages and unique previews checked, {len(assets)} URLs including downloads.')
    if args.live:
        with ThreadPoolExecutor(max_workers=4) as pool:
            list(pool.map(compare, assets.items()))
        print('Live files match the local copy.')


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, ET.ParseError) as error:
        sys.exit(str(error))
