"""Independent equilibrium calculation and paper-ledger audit. Standard library only."""
import csv
import itertools
from pathlib import Path
from math import cos, sin, radians, isclose, exp
from functools import lru_cache

ROOT = Path(__file__).resolve().parents[1] / 'data'


def rows(name):
    with (ROOT / (name + '.csv')).open(encoding='utf8', newline='') as stream:
        return list(csv.DictReader(stream))


def check(test, detail):
    if not test:
        raise ValueError(str(detail))


def archive():
    film, positions = rows('source-film'), rows('positions')
    check(len(film) == len(positions) == 8, 'film')
    for r, p in zip(film, positions):
        check(p['id'] == r['id'], p)
        for a, b in [('first_drop_index', 'drop_left'), ('lift_index', 'lift_left')]:
            expected = int(r['sets']) + 1 - int(r[a]) if r[a] else ''
            check(str(expected) == p[b], p)
        grams = int(r['longitudinal_mm']) * int(r['lateral_mm']) * int(r['plies']) * float(r['per_ply_g_m2']) / 1e6
        check(isclose(grams, float(p['set_mass_g']), abs_tol=5.1e-7), p)
    check([int(p['lift_left']) for p in positions if p['lift_left']] == [14, 20, 5, 15], 'lift')
    check([int(p['drop_left']) for p in positions if p['drop_left']] == [21, 18, 53, 32, 36, 46], 'drop')
    windows = rows('windows')
    check(len(windows) == 60, 'window count')
    for w in windows:
        for key, col in [('drop_left', 'first_drops_captured'), ('lift_left', 'lifts_captured')]:
            check(sum(int(p[key]) <= int(w['start']) for p in positions if p[key]) == int(w[col]), w)
    c = rows('source-cartons')
    check(sum(int(r['boxes']) for r in c) == 60, 'box count')
    check(all(isclose(float(r['none_per_box']) + float(r['short_per_box']), float(r['total_per_box'])) for r in c), 'carton totals')
    check([float(r['multiple_dispense_pct']) for r in rows('source-towels')] == [0, 1.25, 0, 1.25, 0, 1.25, 5], 'multiples')
    print('Archive: 8 soft designs, 60 cartons, 60 windows, 7 towel tests')


def verify_reference():
    # Work in newtons and metres. Compare friction cone and the moment arm
    # of the table reaction with the archived gram-equivalent threshold.
    u = 9.80665 / 1000
    cases = rows('reference')
    check(len(cases) == 640, 'reference count')
    for r in cases:
        n, angle, arm = int(r['left']), radians(float(r['angle'])), r['arm']
        box = r['kind'] == 'box'
        mass = (38 if box else 9) + .85*n + 100*(arm in 'BD')
        closure = (20 if box else 9) * (arm in 'CD')
        height = 56 if box else 18 - .225*(20-n) - closure
        gap = height - .3*n - closure*box
        leader = max(0, 60 - gap)
        horizontal, up = (u*50*sin(angle), u*50*cos(angle))
        normal = mass*u-up
        residual = min(normal, .5*normal-horizontal, (.05*normal-height*horizontal/1000)/.05)
        check((residual > 1e-10) == bool(int(r['support'])), r)
        check(isclose(gap, float(r['gap_mm']), abs_tol=1e-6), r)
        check((n == 1 and r['leader_mm'] == '') or
              (n != 1 and isclose(leader, float(r['leader_mm']), abs_tol=1e-6)), r)
        check((residual > 1e-10 and (n == 1 or leader >= 20)) == bool(int(r['both'])), r)
    print('Reference: all 640 rows checked by reaction and moment balance')


@lru_cache(maxsize=None)
def check_support(box, shell, sheet, pitch, gap, follow, mu, force, angle, ballast,
                  closure, decay, redirect, offset):
    a = radians(angle)
    force *= exp(a*redirect)
    bits = 0
    for n in range(1, 11):
        height = gap+20*pitch if box else gap-closure+20*pitch-(20-n)*pitch*follow
        effective = force*(1-decay*(20-n)/19)
        tangent, normal_pull = effective*sin(a), effective*cos(a)
        normal = shell+ballast+n*sheet-normal_pull
        # Equivalent point reactions at x = -50 and +50 mm, summed and differenced.
        shift = (height*tangent - offset*normal_pull)/50
        left, right = (normal-shift)/2, (normal+shift)/2
        if min(2*left, 2*right, normal-tangent/mu) > 1.e-9:
            bits |= 1 << (n-1)
    return bits


@lru_cache(maxsize=None)
def check_reach(reach, gap, pitch, follow, closure, target):
    mask, empty = 1, 0
    for n in range(2, 11):
        projected = reach+closure-(gap+pitch*(1-follow)*(20-n))
        if projected >= target-1.e-9:
            mask |= 1 << (n-1)
        if projected <= 1.e-9:
            empty += 1
    return mask, empty


POPCOUNT = tuple(bin(i).count('1') for i in range(1024))


def score(c, world, angle, add, approach):
    box, shell, sheet, pitch, gap, follow, mu, force, reach = c
    close = min(approach, gap-3)
    if world == 'weak_coupling':
        add /= 4
    if world == 'binding' and approach:
        force += 20
        reach -= 10
    if world == 'sticky':
        mu = 1.4
    if world == 'short_reach':
        reach = 22
    decay = {'relax': .5, 'stiffen': -.25}.get(world, 0)
    redirect = {'redirect_up': .3, 'redirect_down': -1}.get(world, 0)
    target = {'grip10': 10, 'grip30': 30}.get(world, 20)
    base = check_support(box, shell, sheet, pitch, gap, follow, mu, force, angle,
                         add, close, decay, redirect, {'near_edge': 25, 'far_edge': -25}.get(world, 0))
    tip, none = check_reach(reach, gap, pitch, follow, close, target)
    return POPCOUNT[base], POPCOUNT[tip]-1, POPCOUNT[base & tip], none


def grid():
    cases = {'box': [], 'pack': []}
    for r in rows('cases'):
        kind = r['kind']
        cases[kind].append((kind == 'box',) + tuple(float(r[k]) for k in
            ('shell_g', 'sheet_g', 'pitch_mm', 'gap20_mm', 'follow', 'mu', 'load_gf', 'reach_mm')))
    for kind, points in cases.items():
        box = kind == 'box'
        expected = itertools.product([box], [24, 38, 58] if box else [5, 9, 14],
             [.80, .94], [.25, .40], [30, 50, 70] if box else [5, 12, 22],
             [0] if box else [.5, 1], [.3, .5, .8], [5, 10, 20, 35, 50, 70], [32, 52, 72, 92])
        check(len(set(points)) == len(points) and set(points) == set(expected), kind)
    totals = {'grid': 32, 'stress': 192, 'coverage': 168}
    refs = {}
    for filename, length in totals.items():
        actual = rows(filename)
        check(len(actual) == length, filename)
        for row in actual:
            kind = row['kind']
            world = row.get('world', 'fixed')
            angle = int(row['angle'])
            measurements = cases[kind]
            if filename == 'coverage':
                add, close = int(row['add_g']), int(row['approach_mm'])
            else:
                add, close = {'A': (0, 0), 'B': (100, 0), 'C': (0, 20), 'D': (100, 20)}[row['arm']]
            if (kind, world) not in refs:
                refs[kind, world] = [score(c, world, 30, 0, 0)[2] for c in measurements]
            reference = refs[kind, world]
            base = tip = joint = b_all = t_all = j_all = hidden = win = loss = 0
            for c, ref in zip(measurements, reference):
                b, t, j, h = score(c, world, angle, add, close)
                b_all += b == 10
                t_all += t == 9
                j_all += j == 10
                base += b
                tip += t
                joint += j
                hidden += h
                win += j > ref
                loss += j < ref
            n = len(measurements)
            expected = dict(cases=n, base_all=b_all, feed_all=t_all, both_all=j_all,
                 base_positions=base, ready_positions=tip, joint_positions=joint, no_tip=hidden,
                 short_tip=9*n-tip-hidden, gained=win, lost=loss, same=n-win-loss)
            for k, v in expected.items():
                if k in row:
                    check(int(row[k]) == v, (row, k, v))
        print(filename, len(actual), 'rows verified using 10-bit position masks')


if __name__ == '__main__':
    archive()
    verify_reference()
    grid()
