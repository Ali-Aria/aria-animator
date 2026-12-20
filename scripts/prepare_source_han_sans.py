#!/usr/bin/env python3
"""Build verified, locally served SourceHanSans subsets from all displayed UTF-8 text."""

import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile
import unicodedata


def sha256(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def prepare(text_paths, output):
    try:
        from fontTools import subset
        from fontTools.ttLib import TTFont
        import brotli  # noqa: F401 -- required by WOFF2 output
    except ImportError as exc:
        raise ValueError(
            'Existing Python fontTools and Brotli are required; no dependencies were installed. '
            'Use the bundled complete OTF files if these modules are unavailable.'
        ) from exc

    assets = Path(__file__).resolve().parents[1] / 'assets/fonts/source-han-sans'
    source = json.loads((assets / 'source.json').read_text(encoding='utf-8'))
    license_path = assets / 'OFL.txt'
    if sha256(license_path) != source['licenseSha256']:
        raise ValueError('Bundled OFL.txt checksum mismatch.')

    texts = [path.read_text(encoding='utf-8-sig') for path in text_paths]
    codepoints = sorted({
        ord(char) for text in texts for char in text
        if char not in '\r\n\t' and unicodedata.category(char) not in ('Cc', 'Cf')
    } | {0x20})
    if len(codepoints) <= 1:
        raise ValueError('Text inputs contain no visible characters.')

    # Complete both checks before creating or replacing project output files.
    for record in source['fonts']:
        path = assets / record['file']
        if sha256(path) != record['sha256']:
            raise ValueError(f'Bundled font checksum mismatch: {path.name}')
        with TTFont(path) as font:
            if 'fvar' in font or font['OS/2'].usWeightClass != record['weight']:
                raise ValueError(f'Unexpected font weight or variable font: {path.name}')
            cmap = font.getBestCmap()
            missing = [point for point in codepoints if point not in cmap]
            if missing:
                chars = ', '.join(f'U+{point:04X} ({chr(point)!r})' for point in missing)
                raise ValueError(f'Missing glyphs in {path.name}: {chars}')

    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    result = {
        'cssFamily': 'AriaSans',
        'internalFamily': 'Aria Sans Subset',
        'release': source['release'],
        'releaseUrl': source['releaseUrl'],
        'license': source['license'],
        'inputs': [str(path.resolve()) for path in text_paths],
        'codepoints': [f'U+{point:04X}' for point in codepoints],
        'allRequestedGlyphsCovered': True,
        'fonts': [],
    }
    css = []
    with tempfile.TemporaryDirectory(prefix='source-han-sans-', dir=output.parent) as temp:
        stage = Path(temp)
        for record in source['fonts']:
            style = record['style']
            filename = f'aria-sans-{style.lower()}.woff2'
            with TTFont(assets / record['file']) as font:
                options = subset.Options()
                options.flavor = 'woff2'
                options.layout_features = ['*']
                options.name_IDs = ['*']
                options.name_languages = ['*']
                builder = subset.Subsetter(options=options)
                builder.populate(unicodes=codepoints)
                builder.subset(font)
                # Subsets use a separate family; original copyrights stay intact.
                replacements = {
                    1: 'Aria Sans Subset', 2: style,
                    3: f'AriaSansSubset-{style}-{record["sha256"][:12]}',
                    4: f'Aria Sans Subset {style}',
                    6: f'AriaSansSubset-{style}',
                    16: 'Aria Sans Subset', 17: style,
                    18: f'Aria Sans Subset {style}',
                    21: 'Aria Sans Subset', 22: style,
                }
                names = font['name']
                names.names = [item for item in names.names if item.nameID not in replacements]
                for name_id, value in replacements.items():
                    names.setName(value, name_id, 3, 1, 0x409)
                if 'CFF ' in font:
                    cff = font['CFF '].cff
                    cff.fontNames = [f'AriaSansSubset-{style}']
                    top = cff.topDictIndex[0]
                    top.FamilyName = 'Aria Sans Subset'
                    top.FullName = f'Aria Sans Subset {style}'
                    top.Weight = style
                font.flavor = 'woff2'
                font.save(stage / filename)

            # Verify saved output, not only the source font.
            with TTFont(stage / filename) as saved:
                if set(codepoints) - set(saved.getBestCmap()):
                    raise ValueError(f'Generated subset lost requested glyphs: {filename}')
                if saved['OS/2'].usWeightClass != record['weight'] or 'fvar' in saved:
                    raise ValueError(f'Generated subset has incorrect weight: {filename}')
            result['fonts'].append({
                'file': filename, 'weight': record['weight'], 'variable': False,
                'sourceFile': record['file'], 'sourceSha256': record['sha256'],
                'sha256': sha256(stage / filename),
            })
            css.append(
                '@font-face {\n'
                '  font-family: AriaSans;\n'
                f"  src: url('./{filename}') format('woff2');\n"
                f"  font-weight: {record['weight']};\n"
                '  font-style: normal;\n'
                '  font-display: block;\n'
                '}\n'
            )

        (stage / 'source-han-sans.css').write_text('\n'.join(css), encoding='utf-8')
        (stage / 'source-han-sans-fonts.json').write_text(
            json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8'
        )
        shutil.copyfile(license_path, stage / 'OFL-Source-Han-Sans.txt')
        output.mkdir(parents=True, exist_ok=True)
        for path in stage.iterdir():
            os.replace(path, output / path.name)

    return {'output': str(output), 'release': source['release'],
            'codepointCount': len(codepoints), 'weights': [record['weight'] for record in source['fonts']],
            'allRequestedGlyphsCovered': True}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--text', type=Path, action='append', required=True,
                        help='UTF-8 displayed-text file; repeat to include labels and captions.')
    parser.add_argument('--output', type=Path, required=True, help='Project public/fonts directory.')
    args = parser.parse_args()
    try:
        print(json.dumps(prepare(args.text, args.output), ensure_ascii=False))
    except (ValueError, OSError, KeyError) as exc:
        print(f'Font preparation failed: {exc}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
