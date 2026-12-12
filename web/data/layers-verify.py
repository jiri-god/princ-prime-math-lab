"""Read-only checks for Princ’s 4Layer Colander, Python 3.10+.

Run python3 layers-verify.py with the companion JSON and CSV files in this
directory. Add --counts to rerun both million-pair windows (slower).
"""
import argparse
import csv
import json
from fractions import Fraction
from functools import cache
from math import ceil, gcd, isqrt, prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
SHIFTS = (-31950, 1071880, -188106, 915724)
OFFSETS = (-1, 1, 5, 7)
PRIMES = tuple(p for p in range(2, 351) if all(p % q for q in range(2, isqrt(p) + 1)))
MASK = prod(p for p in PRIMES if p <= 101)


def centre(k):
    return k * (k + 1) + SHIFTS[(k % 3 == 1) + 2 * (k % 5 == 2)]


def prime(n):
    """For this experiment n > 101 and n < 2**64. Test twelve prime bases."""
    d = n - 1
    r = 0
    while d % 2 == 0:
        d //= 2
        r += 1
    for a in PRIMES[:12]:
        x = pow(a, d, n)
        if x == 1 or x == n - 1:
            continue
        for _ in range(r - 1):
            x = x * x % n
            if x == n - 1:
                break
        else:
            return False
    return True


def twins():
    with (HERE / 'h20-vrstvy.csv').open() as f:
        rows = [r for r in csv.DictReader(f) if r['name'] == 'H20_CRT']
    assert [int(r['lo']) for r in rows] == [210000001, 250000001]
    for row in rows:
        start = int(row['lo'])
        passed = count = 0
        for k in range(start, start + 1000000):
            n = centre(k)
            if gcd(n * n - 1, MASK) == 1:
                passed += 1
                count += prime(n - 1) and prime(n + 1)
        assert [int(row[a]) for a in ('k', 'pass13', 'pass101', 'twins')] == [
            1000000, 1000000, passed, count]
        print('Start, pass 101, twins:', start, passed, count, flush=True)


@cache
def failures(p):
    ys = {k * (k + 1) % p for k in range(p)}
    return [{y for y in ys if any((y + c + h) % p == 0 for h in OFFSETS)}
            for c in range(p)]


def exceptions():
    with (HERE / 'layers-primes.csv').open() as f:
        rows = list(csv.DictReader(f))
    assert tuple(int(r['p']) for r in rows) == PRIMES
    exceptional = []
    for p, row in zip(PRIMES, rows):
        safe = [c for c, bad in enumerate(failures(p)) if not bad]
        assert int(row['distinct']) == len({h % p for h in OFFSETS})
        assert int(row['universal']) == len(safe)
        assert row['first'] == (str(safe[0]) if safe else '')
        if not safe:
            exceptional.append(p)
    assert exceptional == [3, 5, 7, 11, 13, 17, 19, 23, 29, 37]
    assert [c for c, bad in enumerate(failures(31)) if not bad] == [11, 17]
    print('Exceptional primes:', exceptional)
    return exceptional


def covers(shifts, ps):
    """Can independent choices of y eliminate every shift? Bit i = surviving shift i."""
    keep = []
    for p in ps:
        options = {sum(1 << i for i, c in enumerate(shifts)
                       if y not in failures(p)[c % p]) for y in {k * (k + 1) % p for k in range(p)}}
        keep.append([m for m in options if not any(n != m and n & m == n for n in options)])
    keep.sort(key=len)

    @cache
    def search(j, alive):
        if not alive or j == len(keep):
            return bool(alive)
        return all(search(j + 1, alive & mask) for mask in keep[j])

    return search(0, (1 << len(shifts)) - 1)


def quadruplets():
    ex = exceptions()
    data = json.loads((HERE / 'layers-certificates.json').read_text())
    # Modulo 30 each product residue needs its own shift.
    ys = {k * (k + 1) % 30 for k in range(30)}
    assert len(ys) == 6
    assert [n for n in range(30) if all(gcd(n + h, 30) == 1 for h in OFFSETS)] == [12]
    cap = {}
    for p in ex[2:]:
        w = {int(y): Fraction(t) for y, t in data['local'][str(p)]['dual'].items()}
        assert min(w.values()) >= 0 and w.keys() <= {k * (k + 1) % p for k in range(p)}
        assert all(sum(w.get(y, 0) for y in f) >= 1 for f in failures(p))
        cap[p] = sum(w.values())

    @cache
    def lower(ps):
        answer = 1
        for p in ps:
            needed = lower(ps - {p})
            # m - ceil(m/C) >= needed iff m >= needed*C/(C-1).
            answer = max(answer, ceil(needed * cap[p] / (cap[p] - 1)))
        return answer

    assert [r['B'] for r in data['results']] == [5, 7, 11, 13, 17, 19, 23, 29, 31, 37]
    for r in data['results']:
        b = r['B']
        shifts = data['constructions'][str(b)]['shifts']
        ps = [p for p in PRIMES if 5 < p <= b]
        lo = 6 * lower(frozenset(p for p in ps if p in cap))
        assert lo == r['lower'] <= len(shifts) == r['upper']
        assert len(set(shifts)) == len(shifts)
        for y in ys:
            block = [c for c in shifts if (y + c) % 30 == 12]
            assert covers(block, ps)
        print('Limit, lower bound, verified cover:', b, lo, len(shifts))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions are required. Run Python without -O.')
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--counts', action='store_true', help='also recompute two million pairs')
    args = parser.parse_args()
    assert all(gcd(centre(k)**2 - 1, 30030) == 1 for k in range(30030))
    print('Twin candidate rule verified for a full period of 30,030.')
    quadruplets()
    if args.counts:
        twins()
