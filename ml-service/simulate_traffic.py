"""Send reproducible normal or drifted traffic to a running service."""
import argparse
import json
import os
import urllib.request

from data import make_data

BASE = os.getenv('ML_URL', 'http://localhost:8000').rstrip('/')


def students_for(count, seed=7, drift=False):
    X, _ = make_data(count, seed=seed, drift=drift)
    return [dict(cgpa=float(r[0]), internships=int(r[1]), projects=int(r[2]),
                 coding_score=float(r[3])) for r in X]


def post(path, body):
    request = urllib.request.Request(BASE + path, data=json.dumps(body).encode(),
                                     headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.loads(response.read())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('mode', nargs='?', choices=['normal', 'drift'], default='normal')
    parser.add_argument('count', nargs='?', type=int, default=100)
    args = parser.parse_args()
    if args.count < 1:
        parser.error('count must be positive')
    try:
        for student in students_for(args.count, seed=8 if args.mode == 'drift' else 7,
                                    drift=args.mode == 'drift'):
            post('/predict', student)
    except Exception as error:
        raise SystemExit(f'Request failed: {error}. Is the service running at {BASE}?')
    print(f'Sent {args.count} {args.mode} requests, {args.count} answered 200 OK')


if __name__ == '__main__':
    main()
