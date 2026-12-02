"""Compare recent logged inputs with a model's training baseline using PSI."""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from data import FEATURES

MIN_ROWS = 30
MODELS_DIR = Path(__file__).parent / 'models'


def psi(expected, actual):
    return sum((max(a, 0.0001) - max(e, 0.0001))
               * math.log(max(a, 0.0001) / max(e, 0.0001))
               for e, a in zip(expected, actual))


def status_for(value):
    return 'stable' if value < 0.1 else 'WARNING' if value < 0.25 else 'ALERT'


def drift_report(records, baseline):
    report = []
    for name in FEATURES:
        base = baseline['features'][name]
        values = np.array([r['inputs'][name] for r in records], dtype=float)
        counts = np.bincount(np.searchsorted(base['edges'], values, side='left'),
                             minlength=len(base['edges']) + 1)
        value = psi(base['expected'], counts / len(values))
        report.append({'feature': name, 'train_mean': base['mean'],
                       'recent_mean': float(values.mean()), 'psi': value,
                       'status': status_for(value)})
    return report


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('log', type=Path)
    parser.add_argument('version', choices=['v1', 'v2'])
    parser.add_argument('window', nargs='?', type=int, default=100)
    args = parser.parse_args()
    if args.window < MIN_ROWS:
        parser.error(f'window must be at least {MIN_ROWS}')
    if not args.log.exists():
        parser.error('Log not found. Send traffic first.')
    meta = json.loads((MODELS_DIR / args.version / 'meta.json').read_text(encoding='utf-8'))
    records = [json.loads(line) for line in args.log.read_text(encoding='utf-8').splitlines() if line.strip()]
    records = [r for r in records if r['model_version'] == args.version][-args.window:]
    if len(records) < MIN_ROWS:
        parser.error(f'Not enough predictions ({len(records)}). Send at least {MIN_ROWS} requests.')
    print(f'Drift check for {args.version}: last {len(records)} predictions vs training data')
    print(f'{"feature":<14}{"train mean":>11}{"recent mean":>13}{"PSI":>8} status')
    report = drift_report(records, meta['baseline'])
    for row in report:
        print(f'{row["feature"]:<14}{row["train_mean"]:>11.2f}{row["recent_mean"]:>13.2f}'
              f'{row["psi"]:>8.3f} {row["status"]}')
    print(f'Average predicted probability: training {meta["baseline"]["mean_probability"]:.3f}, '
          f'recent {np.mean([r["probability"] for r in records]):.3f}')
    statuses = {r['status'] for r in report}
    if 'ALERT' in statuses:
        print('RESULT: DRIFT ALERT. Investigate the data source and evaluate on fresh labeled data.')
    elif 'WARNING' in statuses:
        print('RESULT: some shift. Keep watching.')
    else:
        print('RESULT: inputs look like the training data. No action needed.')
    print('PSI guide: below 0.1 stable | 0.1 to 0.25 some shift | 0.25 or above major shift')
    print('Data drift alone does not prove accuracy loss or justify an automatic rollback.')


if __name__ == '__main__':
    main()
