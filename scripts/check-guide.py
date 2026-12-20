#!/usr/bin/env python3
"""Check static navigation and download coverage offline. Layout needs a browser."""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

WEB = Path(__file__).resolve().parents[1] / 'web'
SITE = 'https://math.princ.biz/'
HEADER = {'index.html#cocoon', 'index.html#space', 'guide.html#primes',
          'guide.html#zeta', 'sculpture-gallery.html', 'guide.html#papers',
          'guide.html', 'about.html'}


SCULPTURES = ('sculpture-gallery.html', 'prime-bloom.html', 'zeta-split.html',
              'index.html#shell', 'newton.html', 'dirichlet.html',
              'shapes-studio.html', 'solids.html', 'mandelbrot.html', 'mandelbulb.html')


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.header, self.main, self.links, self.ids = set(), set(), set(), set()
        self.gallery, self.active = [], []
        self.in_gallery, self.facts, self.lenses = False, 0, 0
        self.regions = []
        self.sections = {}
        self.schema = None
        self.in_schema = False
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = a.get('class', '').split()
        if 'art-nav' in classes:
            self.in_gallery = True
        if tag == 'aside' and 'gallery-fact' in classes:
            self.facts += 1
        if 'id' in a:
            self.ids.add(a['id'])
        if tag == 'script' and a.get('src', '').split('?')[0] == 'gallery-lens.js':
            self.lenses += 1
        if tag == 'script' and a.get('type') == 'application/ld+json':
            self.in_schema = True
        if tag in ('header', 'main', 'section'):
            if tag == 'header':
                region = self.header if 'lab-header' in a.get('class', '').split() else set()
            elif tag == 'main':
                region = self.main
            else:
                region = self.sections.setdefault(a.get('id'), set())
            self.regions.append(region)
        if tag == 'a' and 'href' in a:
            if self.in_gallery:
                self.gallery.append(a['href'])
                if a.get('aria-current') == 'page':
                    self.active.append(a['href'])
            self.links.add(a['href'])
            for region in self.regions:
                region.add(a['href'])

    def handle_endtag(self, tag):
        if tag == 'div':
            self.in_gallery = False
        if tag in ('header', 'main', 'section'):
            self.regions.pop()
        if tag == 'script':
            self.in_schema = False

    def handle_data(self, data):
        if self.in_schema:
            self.schema = json.loads(data)


def need(where, required, found):
    missing = required - found
    if missing:
        sys.exit(f'{where} missing {", ".join(sorted(missing))}')


def main():
    pages = {f.name: Links(f) for f in WEB.glob('*.html') if f.name != 'vrstvy.html'}
    for name, page in pages.items():
        need(name + ' header', HEADER, page.header)

    for exhibit in (*SCULPTURES, 'shapes.html'):
        page = pages[urlsplit(exhibit).path]
        active = [] if exhibit == 'shapes.html' else [exhibit]
        if page.lenses != 1:
            sys.exit(f'{exhibit} needs one gallery script')
        if page.gallery != [*SCULPTURES, 'resonance.html'] or page.active != active:
            sys.exit(f'{exhibit} has an incorrect gallery menu or active link')
        if page.facts != 1:
            sys.exit(f'{exhibit} needs one gallery fact')

    previews = {path.name for path in (WEB / 'sculptures').glob('*.jpg') if path.stat().st_size}
    stems = {p.removesuffix('-free.jpg') for p in previews if p.endswith('-free.jpg')}
    if len(stems) != 25 or 'mandelbulb' not in stems or previews != {f'{slug}-{view}.jpg' for slug in stems
                                        for view in ('free', 'original')}:
        sys.exit('Gallery needs 25 pairs of Free and Original previews')

    guide = pages['guide.html']
    need('guide exhibits', {urlsplit(u).path for u in SCULPTURES},
         {urlsplit(u).path for u in guide.sections.get('sculpture-gallery', set())})
    for section in ('primes', 'sculpture-gallery'):
        need('guide#' + section, {'prime-bloom.html'}, guide.sections.get(section, set()))
    for name in ('sculpture-gallery.html', 'mandelbrot.html'):
        need(name + ' main', {'mandelbulb.html'}, pages[name].main)
    need('Prime Bloom', {'twin-primes.html', 'guide.html#primes', 'index.html#space'},
         pages['prime-bloom.html'].main)
    need('guide content', set(pages) - {'guide.html'}, {urlsplit(u).path for u in guide.main})
    parts = {part['url'] for part in guide.schema['hasPart']}
    need('guide structured data', {SITE if p == 'index.html' else SITE + p
                                   for p in pages if p != 'guide.html'}, parts)
    topics = {'primes', 'zeta', 'papers', 'prime-tests'}
    need('guide structured data', {SITE + 'guide.html#' + topic for topic in topics}, parts)
    for topic in topics:
        need('guide#' + topic, {'prime-tests.html'}, guide.sections.get(topic, set()))
    need('guide#research', {'fejer.html'}, guide.sections.get('research', set()))
    need('home', {'prime-tests.html', 'x56.html'}, pages['index.html'].main)
    need('prime tests', {'prime-tests-proof.pdf', 'H308-Arb-certificate.zip'},
         pages['prime-tests.html'].main)

    search = 'twin-prime-search.html'
    for source in ('index.html', 'prime-tests.html', 'twin-primes.html'):
        need(source, {search}, pages[source].main)
    for topic in ('papers', 'twin-primes'):
        need('guide#' + topic, {search}, guide.sections.get(topic, set()))
    need(search, {'twin-primes.html', 'prime-tests.html', 'twin-prime-search.md',
                  'twin-prime-bounds.md', 'data/twin-prime-search-check.py',
                  'twin-prime-search-prompt.txt'}, pages[search].main)

    downloads = {f.name for f in WEB.iterdir() if f.name.endswith(('.md', '-prompt.txt', '.pdf', '.zip'))}
    downloads.update('data/' + f.name for f in (WEB / 'data').iterdir()
                     if f.is_file() and f.suffix != '.js')
    html = {urljoin(SITE + name, href) for name, page in pages.items() for href in page.links}
    llms = (WEB / 'llms.txt').read_text(encoding='utf-8')
    agents = set(re.findall(r'\((https://math\.princ\.biz/[^)\s]*)\)', llms))
    need('llms.txt', {SITE + 'guide.html#' + topic for topic in topics}, agents)
    agent_pages = {urlsplit(u).path.lstrip('/') or 'index.html' for u in agents}
    need('llms.txt', set(pages), agent_pages)
    for label, urls in [('HTML', html), ('llms.txt', agents)]:
        local = {u[len(SITE):] for u in urls if u.startswith(SITE)}
        need(label, downloads, local)
        for link in local:
            target = urlsplit(link)
            path = WEB / (target.path or 'index.html')
            if not path.is_file():
                sys.exit(f'{label} links to missing file {link}')
            if target.path == 'guide.html' and target.fragment:
                need(label + ' guide anchors', {target.fragment}, guide.ids)
    print(f'{len(pages)} pages and {len(downloads)} downloads checked in local files.')


if __name__ == '__main__':
    main()
