"""Compare logged live/shadow predictions, grouped by version pair."""
import argparse
import json
from collections import defaultdict
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('log', nargs='?', type=Path, default=Path('predictions.jsonl'))
    args = parser.parse_args()
    if not args.log.exists():
        parser.error('Log not found. Send traffic first.')
    groups = defaultdict(list)
    for line in args.log.read_text(encoding='utf-8').splitlines():
        if line.strip():
            record = json.loads(line)
            if 'shadow' in record:
                groups[record['model_version'], record['shadow']['version']].append(record)
    if not groups:
        parser.error('No shadow records. Start with SHADOW_VERSION=v2 and send traffic.')
    for (live, shadow), records in sorted(groups.items()):
        differences = [abs(r['probability'] - r['shadow']['probability']) for r in records]
        disagree = sum((r['probability'] >= 0.5) != (r['shadow']['probability'] >= 0.5)
                       for r in records)
        print(f'Live model: {live}  Shadow model: {shadow}')
        print(f'Requests compared: {len(records)}')
        print(f'Average probability (live): {sum(r["probability"] for r in records) / len(records):.3f}')
        print(f'Average probability (shadow): {sum(r["shadow"]["probability"] for r in records) / len(records):.3f}')
        print(f'Average difference: {sum(differences) / len(records):.3f}')
        print(f'Biggest difference: {max(differences):.3f}')
        print(f'Labels that disagree: {disagree} of {len(records)} ({100 * disagree / len(records):.0f}%)')
        print('Agreement alone does not establish model quality; collect real outcomes.')


if __name__ == '__main__':
    main()
