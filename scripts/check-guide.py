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


class Links(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.header, self.main, self.links, self.ids = set(), set(), set(), set()
        self.regions = []
        self.sections = {}
        self.schema = None
        self.in_schema = False
        self.feed(path.read_text(encoding='utf-8'))
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if 'id' in a:
            self.ids.add(a['id'])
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
            self.links.add(a['href'])
            for region in self.regions:
                region.add(a['href'])

    def handle_endtag(self, tag):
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

    guide = pages['guide.html']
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
