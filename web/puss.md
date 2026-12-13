# Princ–Ulam–Sacks Space (PUSS)

PUSS maps the complex plane into four bounded real coordinates. It takes the
fully tilted Ulam–Sacks displacement at height τ and adds two pieces of
information. The real input σ shifts the third coordinate, and the fourth
coordinate records τ. The inverse recovers both inputs from their four
coordinates.

[Canonical Markdown](https://math.princ.biz/puss.md) ·
[Interactive PUSS calculator](https://math.princ.biz/#space) ·
[Self-contained build prompt](https://math.princ.biz/puss-prompt.txt) ·
[Princ’s Wrapped Cocoon](https://math.princ.biz/#cocoon) ·
[Cocoon neck](https://math.princ.biz/neck.html) ·
[Machine-readable exhibit guide](https://math.princ.biz/llms.txt)

## 1. The square and round spirals

Identify an ordered pair (x,y) with x + iy. Use radians throughout.

Start the counterclockwise Ulam spiral at U(1) = (0,0), U(2) = (1,0) and
U(3) = (1,1). For integer n ≥ 2, put m = (isqrt(n−1)+1) // 2, s = 2m
and j = (s+1)²−n. Here isqrt is the exact integer square root and // is
integer division.

| Offset | U(n) |
| --- | --- |
| 0 ≤ j < s | (m−j, −m) |
| s ≤ j < 2s | (−m, −m+j−s) |
| 2s ≤ j < 3s | (−m+j−2s, m) |
| 3s ≤ j < 4s | (m, m−j+3s) |

For a real t ≥ 1, use k = floor(t), f = t−k, and the straight segment
U_lin(t) = (1−f)U(k) + fU(k+1). The Sacks position is
S(t) = √t exp(2πi√t). Matching average densities scales S by 1/√π.
Divide the difference by √t to compare positions at different sizes.

    D(t) = (S(t)/√π − U_lin(t))/√t
    dx = Re D(t),  dy = Im D(t),  w = hypot(dx,dy)

## 2. Tilt and real-parameter continuation

The tilt coordinate u ranges from 0 to 1. For D(t) ≠ 0, write
φ = arg D(t) in the principal range and θ = φ−t. The tilt is

    B_u(t) = w (cos(uφ) cos θ, cos(uφ) sin θ, sin(uφ)).

For D = 0 the whole vector is zero. The length remains w for every u.
The fully tilted vector B(t) = B₁(t) has a formula that avoids taking an
argument, so it avoids any angle-branch choice at the endpoint.

    Bx(t) + i By(t) = dx (dx+i dy) exp(−it) / w
    Bz(t)          = dy

Here dx keeps its sign. When D = 0 set Bx = By = Bz = 0 directly. The norm is
w, so B stays continuous there. Use B(t) = t B(1) for 0 ≤ t < 1 and
B(t) = −B(−t) for t < 0. These fixed choices extend the curve to the whole
real parameter line and preserve the original integer positions on its
positive side. Continuity at integers follows from the interpolation, and
the two extensions meet continuously at t = 0 and t = ±1.

In the [top view](https://math.princ.biz/#spirals) at positive integer t = n, the radius is |dx|.
The signed factor dx adds a half turn when negative. On the outer
branches of the left (dx > 0) and right (dx < 0) Ulam edges, the
angles bend in opposite directions when traced outward. For n = 710k + 3,
the factor exp(−in) turns clockwise by only 710 − 226π radians per step
modulo 2π. Both primes and composites show the effect.

## 3. PUSS coordinates and metric

For z = σ + iτ with both coordinates real, put

    F(σ,τ) = (Bx(τ), By(τ), Bz(τ) + ½ tanh(σ−½), 2 atan(τ)/π).

The calculator’s spatial view shows (F₁,F₂,F₃), followed by an ordinary
camera projection onto the screen. The marked curve uses σ = ½ and
0 ≤ τ ≤ 40. Its point at integer τ = n is exactly the fully tilted
integer-cocoon point in the first three coordinates. The domain has two
real coordinates, σ and τ. Four is the ambient coordinate count.

Given a point in the image of F, recover the input using

    τ = tan(πF₄/2)
    σ = ½ + atanh(2(F₃−Bz(τ))).

The two inverse functions are continuous on their respective open
intervals. Thus F is a continuous embedding with a continuous inverse
on its image. Euclidean distance using all four coordinates defines
d_PUSS(A,B) = ‖F(A)−F(B)‖₂. The inverse guarantees positive distance for
distinct inputs, and the Euclidean norm gives symmetry and the triangle
inequality. Distance using only the first three coordinates is a
pseudometric on the original input plane because it can merge inputs.

On ring m, |U(n)| ≤ √2 m and n ≥ 2m². Therefore |U(n)| ≤ √n. Convexity
of the norm followed by concavity of √t gives |U_lin(t)| ≤ √t. It follows
that |B(t)| = |D(t)| ≤ 1+1/√π for t ≥ 1, and the continuation obeys
the same bound. The shift in F₃ has magnitude < ½ and |F₄| < 1. Hence

    ‖F‖₂ < hypot(1.5 + 1/√π, 1) < 2.295.

The image has compact closure in four-dimensional Euclidean space.
This is a statement about input positions. Extending a function such as
the Riemann zeta function to the added boundary would require a separate
argument. The construction evaluates no zeta values.

## 4. Standard-library reference and checks

The reference writes the Sacks phase using the fractional part of √t.
The site’s PUSS calculator evaluates the equivalent full angle. For
large t, precision in t and in trigonometric argument reduction matters.
The calculator uses doubles and restricts |σ| ≤ 15 and |τ| ≤ 10⁹.
Even finite values of tanh and atan can round to their limiting values
in finite precision. Near the image boundary, the numerical inverse
amplifies errors. The exact mathematics and floating-point limits are
separate.

```python
from math import atan, atanh, cos, floor, hypot, isqrt, pi, sin, sqrt, tan, tanh

def ulam(n):
    if n == 1:
        return 0, 0
    m = (isqrt(n - 1) + 1) // 2
    s = 2 * m
    j = (s + 1)**2 - n
    if j < s:
        return m - j, -m
    if j < 2 * s:
        return -m, -m + j - s
    if j < 3 * s:
        return -m + j - 2 * s, m
    return m, m - j + 3 * s

def b(t):
    if t < 0:
        return tuple(-v for v in b(-t))
    if t < 1:
        return tuple(t * v for v in b(1))
    k = floor(t)
    f = t - k
    (x, y), (x1, y1) = ulam(k), ulam(k + 1)
    root = sqrt(t)
    r = floor(root)
    phase = 2 * pi * (t - r*r) / (root + r)
    dx = cos(phase) / sqrt(pi) - (x + f*(x1 - x))/root
    dy = sin(phase) / sqrt(pi) - (y + f*(y1 - y))/root
    w = hypot(dx, dy)
    if w == 0:
        return 0., 0., 0.
    c, s = cos(t), sin(t)
    return dx*(dx*c + dy*s)/w, dx*(dy*c - dx*s)/w, dy

def puss(sigma, tau):
    x, y, z = b(tau)
    return x, y, z + .5*tanh(sigma - .5), 2*atan(tau)/pi

def inverse(f):
    tau = tan(pi*f[3]/2)
    sigma = .5 + atanh(2*(f[2] - b(tau)[2]))
    return sigma, tau

def distance(a, b):
    return hypot(*(x - y for x, y in zip(a, b)))

assert [ulam(n) for n in (1, 2, 3, 7, 9, 25)] == [
    (0, 0), (1, 0), (1, 1), (-1, -1), (1, -1), (2, -2)
]
assert puss(.5, 0) == (0, 0, 0, 0)
assert distance(puss(.5, 1), (.30483293294, -.47474916449, 0, .5)) < 2e-9
assert distance(puss(.5, 2),
                (-.73760198635, -.93549298924, .28959196703, .70483276470)) < 2e-9
for sigma, tau in [(.5, 0), (0, 14), (1, -5.3), (-1, .25), (2, 20)]:
    assert distance(inverse(puss(sigma, tau)), (sigma, tau)) < 1e-8
assert abs(distance(puss(0, 14), puss(1, 14)) - tanh(.5)) < 1e-12
first = puss(.260727251, 1.347742604)
second = puss(.739272749, 5.680850174)
assert distance(first[:3], second[:3]) < 2e-8
assert abs(distance(first, second) - .29545814768) < 2e-8
```

With the rounded inputs used by the calculator, the last example has
3D distance about 8.16 × 10⁻¹⁰ and 4D distance about 0.295458148.
An exact intersection in the first three coordinates can be constructed
using two roots of Dₓ(t) = 0, one in [1.34,1.36] and one in [5.67,5.69].
Choose the roots u and v. Let δ = Bz(v)−Bz(u). With |δ| < 1, set
σ_A = ½ + atanh(δ) and σ_B = ½ − atanh(δ). Then
F₁ = F₂ = 0 for both and their third coordinates match. Their fourth
coordinates differ. The brackets and |δ| < 1 can also be checked from
the formulas in section 1. The rounded inputs above approximate this
construction.

## Reuse and sources

Princ Prime Math Lab by jiri-god.
[Project source and license](https://github.com/jiri-god/princ-prime-math-lab) ·
[Stein, Ulam & Wells (1964)](https://doi.org/10.2307/2312588) ·
[Robert Sacks’s spiral formulas](https://www.numberspiral.com/p/p006.html)
