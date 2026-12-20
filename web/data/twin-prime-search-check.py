"""Finite checks for Twin primes: bounds and open estimates. Python 3.9+.

No input files, external packages, network access or third-party imports.
All bounds use rational arithmetic. Does not verify analytic estimates.
"""
from fractions import Fraction as Q
from math import factorial, isqrt

if not __debug__:
    raise SystemExit("Run without -O so assertions are active.")


def log_bounds(x):
    """log(x) via twice atanh, with a geometric tail."""
    u = (Q(x) - 1) / (Q(x) + 1)
    assert 0 <= u <= Q(1, 2)
    lo = 2 * sum(u**j / j for j in range(1, 41, 2))
    return lo, lo + 2 * u**41 / (41 * (1 - u**2))


def exp_upper(x):
    assert isinstance(x, Q) and 0 <= x < 2
    return (sum(x**i / factorial(i) for i in range(17))
            + x**17 / (factorial(17) * (1 - x / 18)))


def up(x):
    return Q(-((-x * 10**12) // 1), 10**12)


def display(name, lo, hi):
    assert lo <= hi
    def fmt(n):
        whole, frac = divmod(n, 10**9)
        return f"{whole}.{frac:09d}"
    print(name, f"[{fmt((lo*10**9)//1)}, {fmt(-((-hi*10**9)//1))}]")


def arithmetic():
    # Power sums in the two channels and the beta-integral recurrence.
    for a in range(1, 65):
        z = Q(1, a)
        b = z + 6*z**4 * sum(i*(a-i) for i in range(1, a))
        assert b == 2*z-z**3
        assert (3*z*z-b == 2) if a == 1 else (3*z*z-b < 0)
        for e in range(1, 65):
            # Two positive formal log values, extended additively.
            ell = 3*a + 7*e
            v = Q(2*3*7, ell**2)
            b = Q(12*(a*3)*3*(e*7)*7, ell**4)
            assert b == 3*a*e*v*v
        beta = Q(factorial(a-1)**2, factorial(2*a-1))
        assert 2*Q(factorial(a)**2, factorial(2*a+1))/beta == Q(a, 2*a+1)
        assert 2**a*beta > Q("0.21928")*Q(3, 8)**(a-1)
    assert Q(1, 2)+Q(-18+3, 30) == -2+Q(18-2, 8) == 0
    assert {15, 12}.isdisjoint({16, 17, 13, 14})
    # Check the template by residues, without seeking any prime translates.
    q = 3*5*7*11*13*17*19*23
    offsets = {2*i*q for i in range(25)} | {2+2*(i+5)*q for i in range(25)}
    shifts = {j-i for i in offsets for j in offsets if j > i}
    assert len(offsets) == 50 and len(shifts) == 73 and 2 in shifts
    for p in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47):
        assert len({x % p for x in offsets}) < p


def nine_moments():
    # Assume each supplied center/scale is within radius/scale of M_j.
    x, scale, radius = 63000000, 10**12, 1
    centers = (483575295895938604, 328163549071315639, 279457883281766151,
               261098909887066312, 253476872856024436, 250148545469078288,
               248652327649698184, 247967090965676873, 247649172803611704)
    # First-kind Chebyshev polynomials at 4v-1, low powers first.
    prev, coeff = [1], [-1, 4]
    for _ in range(7):
        row = [-z for z in prev]+[0, 0]
        for j, z in enumerate(coeff):
            row[j] -= 2*z
            row[j+1] += 8*z
        prev, coeff = coeff, row
    den = sum(coeff)
    assert len(coeff) == len(centers) and den == 665857
    mid = sum(a*b for a, b in zip(coeff, centers))
    err = centers[0]+radius+radius*sum(map(abs, coeff))
    lo, hi = Q(mid-err, scale*den), Q(mid+err, scale*den)
    display(f"T from nine supplied moment intervals at X={x}", lo, hi)
    assert -((-lo)//1) == hi//1 == 247366


def boxes():
    # Direct counts by segmented sieving, independent of the parity clues.
    for k, expected in ((10010, 615), (1000000, 338), (10000000, 251)):
        lo, hi = 6*k-1, 6*(k+10009)+1
        flags = bytearray([1])*(hi-lo+1)
        for d in range(2, isqrt(hi)+1):
            start = (-lo) % d
            flags[start::d] = bytes(len(flags[start::d]))
        assert sum(a*b for a,b in zip(flags[::6], flags[2::6])) == expected
        print("Box start", k, "direct count", expected)
    # Assume the supplied local minima and the fourfold cover.
    assert (9*5+6*6+3)//4 == 21
    print("Conditional cover bound 21. Local window minima are not verified.")


def two_ends():
    l3, u3 = log_bounds(3)
    gamma_upper = (sum(Q(1, i) for i in range(1, 11)) - 3*log_bounds(2)[0]
                   - log_bounds(Q(5, 4))[0] - Q(1, 20) + Q(1, 1200))
    c = Q("0.315")
    assert exp_upper(2*gamma_upper)*c < 1
    assert Q(25, 2)-9*u3+Q(1, 20) > Q("2.66")
    assert Q(2631, 9)-198*l3 < Q("74.85")
    assert 49*c-(Q("74.85")*c-20)/Q("2.66") > Q("14.089")
    b = Q("14.08")
    theta = (4+5*Q("0.4999"))/12
    log_gap = log_bounds(Q(5001, 4999))[1]
    assert Q("14.089")/4400 > 8*log_gap and b/4760 > 4*log_gap/theta
    assert b*Q(21, 5) > 32/theta
    assert 4+5*Q("0.4999") == 12*Q("0.541625")
    # Arithmetic only, assuming the proposed central-divisor bound.
    assert 4*Q("0.048")*510 < 100
    # 3/2 - sqrt(2) > 3/35, and 10*h^(3/35) < .95.
    assert (Q(3, 2)-Q(3, 35))**2 > 2
    assert 10**35 * Q(10, 9*10**12)**3 < Q("0.95")**35
    print("Two-end lower expression > 14.089. Ratio comparisons pass given sieve inputs.")


def brightness():
    l2, u2 = log_bounds(2)
    l3, u3 = log_bounds(3)
    b = Q(7, 2)*l3 - 4*u2
    assert b > Q("1.0725542880")
    # I = 2 integral_0^(1/3) atanh(x)/(1-x) dx.
    x = Q(1, 3)
    lo = 2*sum(x**(i+j+1)/(i*(i+j+1)) for i in range(1, 32, 2)
               for j in range(32))
    hi = lo + 4*x**33/(33*(1-x)**2)
    assert Q(3, 8)*(Q(7, 2)*log_bounds(Q(9, 7))[0]-4*hi) > Q("0.10901")
    assert Q(3, 8)*(b-Q(40, 11)*hi) > Q("0.20145")
    assert Q(3, 8)*(1-Q(40, 11)*hi/b) > Q("0.18782488")
    display("Formal mean (alpha=0)", Q(3, 2)/(1+u3+hi), Q(3, 2)/(1+l3+lo))
    display("Formal mean (alpha=1)", 1/(2*u3), 1/(2*l3))

    def weight(x):
        return 2*x*(1-x)

    n = 2016
    step = Q(1, 12*n)
    a = Q(1, 4)
    rows = []
    for i in range(n):
        u = a + i*step
        v = u + step
        theta = (2+3*u)/5
        assert 2 < 4*theta < 3 and v+theta < 1
        pair = 2*step/(theta*u*(1-u))
        triple = pair*log_bounds((1-2*u)/u)[1]
        both = pair+triple
        if v <= Q(2, 7):
            both = min(both, 2*step/(v*(1-Q(5, 2)*v)))
        rows.append((up(triple), up(both), weight(v)-weight(u)))
    cost = sum(z[0] for z in rows)
    lower = weight(a)*max(0, 1-cost/b)
    for triple, both, gain in rows:
        cost += both-triple
        lower += gain*max(0, 1-cost/b)
    assert lower > Q("0.20444707")
    display("Finite grid lower expression for G/Q, given sieve inputs", lower, lower)
    signal = Q("0.20444707")*Q("1.0725542880")
    assert signal > Q("0.21928") and signal*Q(3, 8) > Q("0.08223")
    print("Given sieve inputs, lower expressions for M1/U and M2/U exceed 0.21928 and 0.08223")
    # Optimize the baseline at the certified lower endpoint b, also valid
    # if the actual lower bound B is larger.
    r = exp_upper(b/4)
    s = (r-1)/(r+1)
    assert s < Q(1, 3) and 4*s/b < Q("0.497025622")
    assert (1+s*s)/(2*b) < Q("0.474457")
    print("Given sieve inputs, upper comparison: G/Q <= 0.497025622 + 0.474457 T/U + o(1)")


if __name__ == "__main__":
    arithmetic()
    nine_moments()
    boxes()
    two_ends()
    brightness()
    print("PASS (finite checks only)")
