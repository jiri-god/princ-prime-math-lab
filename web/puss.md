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
[Machine-readable exhibit guide](https://math.princ.biz/llms.txt) ·
[From a plane to a volume](https://math.princ.biz/geometry.html) ·
[Distances and paths](https://math.princ.biz/puss.html#distances) ·
[Unfolding the surface](https://math.princ.biz/puss.html#strip) ·
[Point symmetry](https://math.princ.biz/puss.html#symmetry) ·
[Prime neighbors](https://math.princ.biz/puss.html#prime-neighbors) ·
[Surface density](https://math.princ.biz/puss.html#surface-density)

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

### A point and its opposite

Take s = σ + it. In the [PUSS calculator](https://math.princ.biz/#space), try
0.4 + 2i and 0.6 − 2i. Their midpoint in the complex plane is ½. In PUSS
their midpoint is the origin. Every coordinate changes sign.

    F(1−s) = −F(s)
    d_PUSS(1−s, 1−w) = d_PUSS(s, w)

Indeed, 1−s reverses both t and σ−½. The extension of B is odd, as are
atan and tanh. This proves the first identity. Negating the difference
of two vectors preserves its Euclidean length, proving the second.
This central reflection is an isometry of the entire PUSS image.

**Another reflection keeps the height.** If ρ = β + iγ is a nontrivial
zeta zero, 1−ρ is its opposite in PUSS. Its partner across the critical
line at the same height is 1−conj(ρ) = 1−β + iγ. Only the third PUSS
coordinate changes in that pair. The two vertical offsets from Bz(γ)
are ±½ tanh(β−½), so

    d_PUSS(ρ, 1−conj(ρ)) = |tanh(β−½)|.

This distance is independent of γ and is the same in 3D and 4D.
For example, the inputs 0.4 + 2i and 0.6 + 2i are about 0.099668 apart.
They are test inputs. Try changing both heights to 20. The distance
stays fixed. Across different heights the reflection level Bz(γ)
varies, so this second reflection need not preserve distances globally.

**Where zeta enters.** The [functional equation](https://dlmf.nist.gov/25.4)
ζ(s) = χ(s)ζ(1−s) involves a factor χ(s). For the completed function
ξ(s) = ½s(s−1)π^(−s/2)Γ(s/2)ζ(s), the equation reads ξ(s) = ξ(1−s).
Together with complex conjugation it gives the
[zero symmetries](https://dlmf.nist.gov/25.10) without assuming the
Riemann hypothesis. PUSS supplies the positions. It computes neither
χ nor ξ. Entering β = ½ for both points sets their separation to zero
by construction. To measure it for a zero we need its actual real part.

**A distance test for a known reformulation.** Fix any real t. Write
Z = F₃(σ,t) and r = |Z−Bz(t)| = ½|tanh(σ−½)|. At this height the two
points with the same r have equal |ξ| by the symmetries above.
[Sondow and Dumitrescu, Corollary 1](https://arxiv.org/pdf/1005.1104#page=2)
gives the following equivalence in PUSS coordinates. The Riemann
hypothesis holds if and only if, for every real t, the function

    r ↦ |ξ(½ + atanh(2r) + it)|

is strictly increasing for 0 < r < ½. The change of variable is
strictly increasing from that open interval onto σ > ½. Its upper
endpoint is never reached. This reformulates a known criterion. It
requires independent values of ξ and makes no monotonicity claim for |ζ|.

### Unfolding the surface

[Play the unfolding](https://math.princ.biz/unfold.html). A single dot on the
center line σ = ½ represents one height t. Hold t fixed and let σ run
through the real numbers. The dot sweeps an open vertical segment of
length one. Together these segments form the PUSS surface.

Write C(t) = Bₓ(t) + iBᵧ(t), y(t) = Bz(t), and q(t) = 2 atan(t)/π.
We need the horizontal motion and the fourth coordinate to lay it flat.

    Z = y(t) + ½ tanh(σ−½)
    q′(t) = 2 / [π(1+t²)]
    ℓ(t) = ∫₀ᵗ √(|C′(u)|² + q′(u)²) du
    ds² = |dC|² + dq² + dZ² = dℓ² + dZ²

The flat map is (ℓ, Z). Since q′ is positive, ℓ is strictly increasing.
Its domain in the plane satisfies |Z−y(t(ℓ))| < ½. The area between two
heights is the difference of their ℓ values. The center line itself
has 4D speed √(ℓ′² + y′²).

This change of coordinates preserves lengths of paths on the surface.
On each compact piece the maps in both directions are locally Lipschitz.
For a path parametrized by length, the chain rule applies almost
everywhere between corners. Where the path stays at the height of a
corner its height derivative vanishes almost everywhere. The same
length identity therefore holds across turns. A straight segment in
the plane gives an intrinsic shortest path when it stays inside the
strip. The wavy boundaries can force a detour. The original 4D metric
measures the straight chord through the surrounding space.

**Where are the corners?** The runs of the square spiral have lengths
1, 1, 2, 2, 3, 3, … . Summing them puts its turns at t = 1 + ⌊k²/4⌋
for integers k ≥ 2. At each turn the vertical derivative jumps by
±1/√t. The fourth derivative component q′ stays positive and unchanged,
so the two tangent vectors cannot point in the same direction. At t = 1
the linear extension meets the spiral. That join is separate.

The two families are t = m²+1 and t = m²+m+1. As m grows, the incoming
and outgoing speeds of the 4D center line at m²+1 both approach
1/√π − ½ for odd m and 1/√π + ½ for even m. At m²+m+1 the roles reverse.
These are approximately 0.06419 and 1.06419. In the first family √t
approaches an integer, and in the second it approaches a half-integer.
The Sacks cosine therefore tends to +1 or −1. The horizontal Ulam
coordinate divided by √t tends to ±½ according to the side of the
square. The speed estimate below combines the two.

**The needle on the same square.** On ring m the bottom row has
n = 4m² + 3m + 1 + j for −m ≤ j ≤ m. It starts at the lower-left
turn j = −m, where n = (2m)² + 2m + 1. The
[needle](https://math.princ.biz/neck.html#poles) uses j = −1,
so n = m(4m+3). At j = m we reach (2m+1)². The spiral continues
one step to the right before turning at (2m+1)² + 1. For ring 2,
these four inputs are 21, 22, 25 and 26.

**Why the long-run mean is 0.43612.** Put a = 1/√π and x = Re D.
The derivative D′ is O(t⁻¹ᐟ²) along every smooth segment. The map
D ↦ xD/|D| is Lipschitz with its continuous value at zero. Thus in
C = exp(−it) xD/|D| the rotation gives speed |x| up to O(t⁻¹ᐟ²).
Adding y′ or q′ in quadrature preserves that estimate. It also
holds for the one-sided limits at turns.

Write √t = N + z/2 with N an integer and 0 ≤ z < 2. The normalized
horizontal square coordinate equals (−1)^(N+1) L(z) + O(1/N),
where L(z) = ½ on [0,1] and L(z) = 3/2−z on [1,2].
This follows from the limiting square in section 5. On adjacent
intervals the two signs average |a cos(πz) ± L(z)| to the larger
of |a cos(πz)| and |L(z)|. The weight dt = (N + z/2) dz changes by
only one between adjacent intervals. The accumulated error through
height T is O(√T), including an unfinished interval. Thus the 3D
and 4D center-line lengths and ℓ(T) all grow as cT + O(√T), where

    c = ½ ∫₀² max(|a cos(πz)|, |L(z)|) dz
    α = arccos(√π / 2) / π
    c = a(1+sin(πα))/π + ¼ − α/2
      ≈ 0.4361224572.

On the first unit interval the maximum switches at α and 1−α.
On the second the cosine term dominates since sin(πv) ≥ 2v
for v = |z−3/2| ≤ ½. The resulting average concerns the geometry
of paths and is distinct from the prime-neighbor radius.

[Zero speeds](zero-speeds.html) bounds the mean of each speed evaluated
at the first trillion positive heights of zeta zeros, counted with
multiplicity. Each mean is within 0.000098297 of c.
[Full proof](zero-speeds.md) · [Numerical checker](data/zero-speeds-check.py.txt) ·
[See the completed function on the strip](unfold.html#xi)

### Chord, route and intrinsic distance

Two prime heights show how far apart the answers can be. Take
½ + 12,253i and ½ + 66,923i. Their **4D chord is about 0.000465164**.
Every trip between them on the PUSS surface has **length over 22,603**.
Any such trip must pass through each intervening integer height in order,
even if it also backtracks. Keep just the first two coordinates at those
crossings. Adding the straight steps |C(k+1)−C(k)| from k = 12,253 through
66,922 already gives about 22,603.50427. Each step underestimates or
equals the length traveled. You can repeat this check with the Python
functions below.

Think of a thread following a sheet that has been rolled up. Its ends
can almost touch in space while remaining far apart along the sheet.
Here the full sheet is the two-dimensional image F(ℂ) in four coordinates.
A folded picture can look solid. The perimeter of a square is still a
curve and its filled interior still has two dimensions.

- **3D chord.** Drop coordinate four and measure between the two remaining
  triples before the camera projects them onto the screen.
- **4D chord.** Use all four coordinates. This is the PUSS metric d_PUSS.
  The segment may leave the surface.
- **Traced length.** Follow one specified route in 4D. A long way around
  the outline counts in full.
- **Intrinsic distance.** Take the infimum of 4D lengths over all
  rectifiable paths joining the points anywhere on F(ℂ). The path may
  leave the displayed shape. It must stay on the surface. The infimum
  need not be attained.

Write d_flat for the straight-line separation of the unfolded coordinates
(ℓ, Z), even if the line crosses a boundary. Since unfolding preserves
path lengths and |Δℓ| dominates the chord of (C,q), we get

    3D chord ≤ 4D chord ≤ d_flat ≤ intrinsic distance ≤ traced length.

See [Metric Geometry, §1.2.3, equation (1.2.18)](https://www.mat.univie.ac.at/~stein/teaching/skripten/Metric_Geometry_Lecture_Notes-2025-04-27.pdf#page=18)
for the general definition.

**When do the 4D chord and intrinsic distance agree?** Exactly when both
inputs have the same τ. Then the vertical segment joins them on the
surface. Otherwise the arc of (C,q) has strictly greater length than its
chord, so even d_flat exceeds the 4D chord. To see strictness, equality
would force the entire arc to be straight. Since q increases, C would be
affine in q on each open subinterval. By reflection it suffices to check
positive t. On (0,1), C(t) = tC(1) while q is nonlinear. On any interval
between consecutive integers above 1, write the real Ulam coordinate
as a + bt. We would have

    |C(t)|² = [cos(2π√t)/√π − (a+bt)/√t]² = |α + βq(t)|².

Both expressions with these fixed coefficients are real analytic for
t > 0. Equality on an open interval would extend to all positive t.
The right side has a finite limit at infinity. The left diverges if b ≠ 0
and oscillates without a limit if b = 0.

**Try a short trip.** From F(½,0) to F(½,t) for 0 ≤ t ≤ 1, B(t) = tB(1)
and Z stays zero. In the unfolded strip the horizontal segment stays
inside, so it achieves the infimum. The 4D chord is √(t²/π + q(t)²).
The intrinsic distance is ℓ(t) = ∫₀ᵗ √(1/π + q′(u)²) du.

**Try a longer trip.** [Open the Expanded square](https://math.princ.biz/shapes.html#square).
The ring at 25% and the dot at 75% are opposite corners. The original
radius is 0.93, rotation 0° and scale 15. With a = 0.93/√2, the inputs
are (½−a,15a) and (½+a,−15a). The 4D chord is about 2.14348.
The unfolded straight distance is about 13.71095. The straight segment
leaves the strip. At t = 3 it has positive Z by symmetry and the positive
Z of the first endpoint, while the top edge y(3)+½ is negative.
Every route must cross this vertical line below the segment, giving a
strict detour. The intrinsic distance is numerically about 14.4.
The two mapped edges together measure about 19.23 in 4D.

The estimate 14.4 comes from sampling vertical cross-sections with
t-spacing at most 1/1024, splitting at integer heights. Minimize the
length of a polygonal line passing through these sections in order.
Allowing closed sections relaxes the problem. Moving both edges inward
by 3.28/1024 gives a conservative comparison on this interval. Between
samples, |y′| ≤ √π + 1 + ½ for |t| ≥ 1 by the spiral formulas and
|Im U_lin(t)| ≤ √|t|. For |t| ≤ 1, y = 0. Thus the narrowed polygon
stays inside. The two computations give about 14.395 and 14.404.
These are numerical estimates, including quadrature of ℓ.

No shortest path achieves the infimum here. A shortest path inside an
open planar region would be locally straight, since we could shorten
any bend inside a small disk. It would therefore be the straight
segment, already ruled out. The same issue can arise even when a
straight segment merely touches the excluded edge.

**How large is the surface?** Since ℓ(T) = cT + O(√T) with c > 0
as above, the intrinsic diameter is infinite even though all four
coordinates are bounded. The closure is compact, so some sequence
of increasing prime heights on the center line has convergent images.
Thin that sequence until successive ℓ gaps tend to infinity. The 4D
chords of successive pairs tend to zero while their intrinsic distances
grow without bound.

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
for a, t in [(.4, 2), (.4, 20), (1.25, -.5), (.5, 0)]:
    f = puss(a, t)
    assert distance(puss(1-a, -t), tuple(-x for x in f)) < 1e-12
    gap = distance(f, puss(1-a, t))
    assert abs(gap - abs(tanh(a-.5))) < 1e-12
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

## 5. How close is the nearest prime in PUSS?

Here “neighbor” means nearest in all four PUSS coordinates on the slice
σ = ½, τ = n. It can be a long way away on the ordinary number line.

**Sharp radius.** The smallest radius of a closed ball centered at each
prime and guaranteed to contain another prime is
d_PUSS(2, 3527) = **0.436039275673329…**. This applies to every prime.
The corresponding ball diameter is about 0.872078551347.

**Local abundance.** Fix any radius R > 0 and relative width ε > 0. For
every sufficiently large integer n, the open PUSS ball centered at
F(½,n) of radius R contains at least c(R,ε)n/log n primes with
n < p ≤ (1+ε)n, where c(R,ε) > 0. The center n may be composite.

### If you’re 10

Put the numbers 2 and 3 into the PUSS calculator with both σ boxes set to
½. Now keep 2 and swap 3 for 3527. Look at the **4D distance** each time.
On an ordinary number line, 3 is just one step from 2. In PUSS, 3527 is
much closer to 2. Its four address numbers happen to fit better.

Imagine each prime drawing a bubble around itself. Start with little
bubbles and grow them all at the same rate. The very last prime to find
another prime in its bubble is 2. Its bubble first touches 3527. The
radius tells you how far it reaches from the center.

### Why the bound extends beyond the calculation

Write a = 1/√π and r = √n mod 2. On the consecutive half-unit intervals
of r in [0,2], the normalized square tends to Q(r) given by

    (−½, ½−2r), (2r−3/2, −½), (½, 2r−5/2), (7/2−2r, ½).

Identify Q with a complex number and put D∞(r) = a exp(2πir) − Q(r).
The exact estimate for n ≥ 2 is

    |D(n) − D∞(r)| ≤ (1 + 1/√2)/√n,
    |F₄(½,n) − 1| ≤ 2/(πn).

To see the first bound, let m be the Ulam ring and let
s = 2m+1−√n ∈ [0,2]. The number of perimeter steps from its final corner
is 4ms+s(2−s). After division by 2m that is 2s plus an error of at most
1/(2m). The square of side 1 is 1-Lipschitz in perimeter distance.
Converting the error to the normalization by √n costs at most 1/√n.
The change of scale adds at most 1/√(2n), because
|2m−√n| ≤ 1 and |Q(r)| ≤ 1/√2. The fourth-coordinate estimate follows
from atan(1/n) ≤ 1/n.

For a complex D with real part dx, the horizontal part of the limiting
map at angle θ is dx D exp(−iθ)/|D|, with zero used when D = 0.
The vertical coordinate is Im D. As r and θ vary, this gives a continuous
map from a torus, with fourth coordinate 1. The horizontal map in D is
3-Lipschitz. Split its difference into the change in dx and the change in
unit vector multiplied by the smaller norm. Appending Im D gives a
Lipschitz constant √10. Since D∞ is (2πa+2)-Lipschitz in r, the full
limiting spatial map is 18-Lipschitz in r and 1.1-Lipschitz in θ.

The sharp radius follows from three checks.

1. For the 78,498 primes up to one million, interval arithmetic verifies
   that 3527 is the unique nearest prime to 2 in that range and every
   other prime has a witness strictly closer than d_PUSS(2,3527).
2. For any angle the distance from 2 is at least the distance computed
   from the horizontal radius, the vertical coordinate and the fourth
   coordinate. The limit distance in this meridian is 5.55-Lipschitz in
   r. Its minimum on a 32,768-point grid is above 0.43827932346784.
   Subtracting the grid spacing allowance and the exact normalization
   errors gives a distance above 0.4364022075 for every n > one million.
3. A 64 × 64 torus grid has a prime witness below one million within
   0.03607930 of every node. The allowance between nodes is at most
   (18+1.1π)/64. Adding the finite normalization errors gives a witness
   below 0.3781544875 for every n > one million, even if n is composite.

Thus the pair at 2 fixes the sharp radius for closed balls. For open
balls the same number is an infimum, and a strictly larger radius is
required for the guarantee at 2.

### Why there are many primes near every large point

The two phases (√p/2, p/(2π)) modulo 1 are jointly equidistributed as
p runs through the primes. By the Weyl criterion it suffices to check
each nonzero integer combination. Theorem 1.5 of Bergelson, Kolesnik
and Son applies when the square-root term is present. For the pure linear
term it applies because the coefficient is a nonzero integer multiple of
1/(2π), hence irrational. [Theorem 1.5, Uniform Distribution of Subpolynomial Functions Along Primes and Applications](https://arxiv.org/pdf/1503.04960#page=3)

For any fixed rectangle E on the phase torus, the prime count in E up
to X is area(E)π(X) + o(π(X)), with π(X) the prime-counting function.
Subtracting the formulas at X = n and X = (1+ε)n gives roughly
area(E)εn/log n primes in that rectangle in the required interval.
Partition the torus into a fixed finite grid of positive-area rectangles
whose limiting image diameters are less than R/2. For each n use the
rectangle containing its own phases. Uniform continuity ensures that
such a grid exists. The finite errors in the map tend to zero uniformly
for p > n. The finitely many rectangle asymptotics thus give one positive
constant and one sufficiently-large cutoff for all centers.

### Check the result

[Download the standalone Python interval checker](https://math.princ.biz/data/puss-neighbors-check.py.txt).
Run it with assertions enabled, using Python 3 with numpy, scipy and
python-flint. The tree only suggests candidate witnesses. Arb verifies
each inequality. It reproduces the finite part of the sharp-radius
proof and the grid bounds. Independent reproduction and review of the
analytical steps are welcome.

These statements concern individual primes and all four coordinates.
They do not give comparable counts for twin primes, a usable cutoff in
the local abundance theorem or a radius that shrinks with n. The camera
view drops the fourth coordinate. A nearby prime in PUSS can be much
larger than its neighbor in the usual numerical order.

## 6. Surface density on the two limiting shells

Fix σ = ½ and take τ = n through the positive integers. The fourth coordinate tends to 1, where the two limiting shells have the same surface areas as in the final 3D projection. A different fixed σ translates both shells vertically. These areas describe the limiting surfaces. Finite points still have distinct fourth coordinates.

On the square ring let u run from 0 to 4, one unit per edge. Each band of a folded profile (r(v), z(v)) has two preimages of length dv in u. The ring phase and the azimuth become jointly uniform. Thus its probability is dv/2. Its area is 2πr(v)√(r′(v)² + z′(v)²) dv. Dividing gives the local density away from the axis and seams.

The inner shell takes a fraction (1 + 2 arccos(√π/2)/π)/4 ≈ 32.6659% of the points and 3.9802% of the total area. Its mean density is 11.70 times the outer shell’s. Restricting n to individual primes gives the same limiting probability law by the joint equidistribution used above. This does not imply uniform density per unit area.

The edge count through 20,000,000 puts 6,530,538 integers and 414,400 of the 1,270,607 primes on the inner branch. The split uses the limiting neck position along each edge. Screen brightness also depends on overlap, depth and exposure.

[Profile, areas and counts](https://math.princ.biz/neck.html#surface-density) · [Equidistribution argument](https://math.princ.biz/neck.html#density)

## Reuse and sources

Princ Prime Math Lab by jiri-god.
[Project source and license](https://github.com/jiri-god/princ-prime-math-lab) ·
[Stein, Ulam & Wells (1964)](https://doi.org/10.2307/2312588) ·
[Robert Sacks’s spiral formulas](https://www.numberspiral.com/p/p006.html)
