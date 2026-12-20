"""Find current shot cards and verify their installed source snapshot."""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'assets/video-shotcraft'


def read_json(relative):
    return json.loads((ROOT / relative).read_text(encoding='utf-8'))


def local_file(relative):
    path = (ROOT / relative).resolve()
    if not path.is_relative_to(ROOT.resolve()):
        raise ValueError(f'Path escapes snapshot: {relative}')
    if not path.is_file():
        raise ValueError(f'Missing source: {relative}')
    return path


def check(catalog, bindings):
    origin = read_json('SOURCE.json')
    if (ROOT / 'demos/_legacy').exists():
        raise ValueError('Retired upstream demos must not enter the current library')
    expected = {(c['name'], s['key']) for c in catalog['cards'] for s in c['styles']}
    actual = [(b['card'], b['style']) for b in bindings]
    if set(actual) != expected or len(actual) != len(expected):
        raise ValueError('Card/style bindings are missing, duplicated or unknown')
    if origin['cards'] != len(catalog['cards']) or origin['styles'] != len(expected):
        raise ValueError('Snapshot counts disagree')
    cards = {c['name']: c for c in catalog['cards']}
    for binding in bindings:
        code = local_file(binding['source']).read_text(encoding='utf-8')
        if not re.search(r'export const\s+' + re.escape(binding['component']) + r'\s*:', code):
            raise ValueError(f'Missing component export: {binding["source"]}')
        card_text = local_file(cards[binding['card']]['source']).read_text(encoding='utf-8')
        source = Path(binding['source'])
        if source.as_posix() not in card_text and source.parent.as_posix() not in card_text:
            raise ValueError(f'Binding is not a reference implementation: {binding["source"]}')
    for relative, digest in origin['sha256'].items():
        path = local_file(relative)
        if hashlib.sha256(path.read_bytes()).hexdigest() != digest:
            raise ValueError(f'Snapshot changed: {relative}')
    imports = 0
    for path in list((ROOT / 'demos').rglob('*.tsx')) + list((ROOT / 'assets/lib').rglob('*.tsx')) + list((ROOT / 'assets/lib').rglob('*.ts')):
        code = path.read_text(encoding='utf-8')
        for target in re.findall(r'''(?:from\s*|import\s*)['"](\.[^'"]+)['"]''', code):
            base = path.parent / target
            options = [base, Path(str(base) + '.tsx'), Path(str(base) + '.ts'),
                       Path(str(base) + '.json'), base / 'index.ts', base / 'index.tsx']
            if not any(p.is_file() and p.resolve().is_relative_to(ROOT.resolve()) for p in options):
                raise ValueError(f'Unresolved relative import: {path.relative_to(ROOT)} -> {target}')
            imports += 1
    print(json.dumps(dict(status='passed', cards=len(cards), styles=len(expected),
                          snapshotFiles=len(origin['sha256']), relativeImports=imports,
                          upstreamCommit=origin['commit']), ensure_ascii=False))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check', action='store_true')
    mode.add_argument('--query', help='Keywords separated by spaces; semantic selection remains the author\'s decision')
    mode.add_argument('--card', help='Exact card name')
    parser.add_argument('--limit', type=int, default=12)
    args = parser.parse_args()
    catalog = read_json('gallery/api/library.json')
    bindings = read_json('bindings.json')
    if args.check:
        check(catalog, bindings)
        return
    terms = (args.query or '').lower().split()
    ranked = []
    for card in catalog['cards']:
        if args.card and card['name'] != args.card:
            continue
        content = json.dumps(card, ensure_ascii=False).lower()
        score = sum(term in content for term in terms)
        if terms and not score:
            continue
        ranked.append((score, card))
    ranked.sort(key=lambda item: (-item[0], item[1]['name']))
    if args.card and not ranked:
        parser.error(f'Unknown card: {args.card}')
    output = []
    for _, card in ranked[:max(1, args.limit)]:
        output.append(dict(name=card['name'], category=card['category'],
                           summary=card['summary'], use=card.get('use'),
                           intention=card.get('intention'), card=card['source'],
                           implementations=[b for b in bindings if b['card'] == card['name']]))
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, KeyError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
