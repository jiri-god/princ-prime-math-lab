# From a plane to a volume · PUSS geometry

Jiří Princ with Codex · Princ Prime Math Lab · December 15, 2026
Draft for independent review. This note has not been peer reviewed.

[Interactive page](geometry.html) · [PUSS definition and reference code](puss.md) · [Numerical checker](data/geometry-check.py.txt) · [Review prompt](geometry-prompt.txt)

We add one input to the PUSS map while keeping its four output coordinates.
The original sheet survives as a slice. A pair of points on that sheet
can have a shorter connecting path if we allow motion through the volume.
For one family the ratio of intrinsic distances tends to 2/π even as both
distances diverge and the ambient chord tends to zero.

## 1. Coordinates and inverse

Use the fully tilted PUSS map. For a real height t ≥ 1 interpolate the
counterclockwise square spiral U linearly between consecutive integers.
U starts at (0,0) at 1 and steps right at 2, up at 3. Equivalently, for
integer n ≥ 2 choose m so that (2m−1)² < n ≤ (2m+1)², put d=2m and
j=(2m+1)²−n. In increasing j the four cases are

    0  ≤ j < d      (m−j, −m)
    d  ≤ j < 2d     (−m, −m+j−d)
    2d ≤ j < 3d     (−m+j−2d, m)
    3d ≤ j < 4d     (m, m−j+3d).

Identify a planar pair with a complex number. With angles in radians set

    D(t) = exp(2πi√t)/√π − U(t)/√t
    A(t) = Re(D(t)) D(t)/|D(t)|, with A=0 at D=0
    C(t) = Bx(t) + i By(t) = A(t) exp(−it)
    Bz(t) = Im D(t).

Extend B=(Bx,By,Bz) linearly from 0 to B(1) on [0,1] and by oddness
for negative t. Put f(v)=½ tanh v and q(t)=2 atan(t)/π. Then

    F(σ,t)   = (Bx(t), By(t), Bz(t)+f(σ−½), q(t))
    G(σ,t,h) = F(σ,t) + (f(h),0,0,0).

All inputs are real. These maps are bounded. Indeed on ring m each
component of U has magnitude at most m and n ≥ 2m², so |U(n)| ≤ √n.
Interpolation and concavity give |U(t)| ≤ √t. For a point (X,Y,Z,Q)
of G the inverse is

    t = tan(πQ/2)
    σ = ½ + atanh(2(Z−Bz(t)))
    h = atanh(2(X−Bx(t))).

Precisely the points with |Q| < 1, Y=By(t), |Z−Bz(t)| < ½ and
|X−Bx(t)| < ½ are in the image. F is the slice h=0. All displayed
inverses are continuous on their images. Both maps are topological
embeddings. In floating point the limiting values of tanh and atan can
round to their endpoints, so inversion near the boundary needs care.

There is no continuous injection of an open three-dimensional ball into
the original sheet. Compose it with the inverse of F and then the standard
inclusion of the plane in three-space. By [invariance of domain, Theorem
1.3.22](https://ghomi.math.gatech.edu/LectureNotes/LectureNotes1G.pdf#page=10)
its image would be open, yet contained in a plane. G uses additional
points in the same ambient space. Here “volume” means a three-dimensional
image in four dimensions. Dropping Q and then drawing the result on a
screen can introduce apparent intersections. Shifting Z alone by f(h)
would fail even before projection. The inputs (σ,h)=(½,1) and (3/2,0)
at the same t would coincide.

## 2. Rulers and paths

Transporting the source metric by the inverse gives the original ruler,
d_src(F(p),F(p′))=|p−p′|. A square of side r then has area r².
The standard PUSS distance d₄ instead measures the Euclidean chord of
the four-coordinate outputs. At fixed t, even an arbitrarily large
change in σ gives a chord shorter than 1.

Use dF and dG for the infima of Euclidean path lengths in the respective
images. A constant-h slice is a translation of F, preserving chords,
surface area and lengths of paths confined to that slice. For endpoints
on the original sheet, d₄ ≤ dG ≤ dF. Define signed arc coordinates
by integrating from 0 to t,

    ℓ′ = hypot(|C′|, q′),   H′ = hypot(By′, q′),   q′ = 2/(π(1+t²)).

Derivatives are taken almost everywhere. All the curves are locally
Lipschitz. For the only potentially troublesome factor z ↦ Re(z) z/|z|,
separate the change in Re(z) from the change in the unit vector. The
latter, multiplied by the smaller modulus, is at most twice the distance
by the triangle inequality. This also covers zero by continuity.

Both arc coordinates increase strictly, with locally Lipschitz inverses
since q′ has a positive minimum on each compact interval. F unfolds
isometrically for path lengths to (ℓ,Z) with |Z−Bz(t)| < ½. G unfolds
to (H,X,Z) with the additional bound |X−Bx(t)| < ½. This follows by
taking speeds along an absolutely continuous parametrization of any
rectifiable path. For example, the squared speed of the (Y,Q) pair is
exactly the squared speed of H along that path. At exceptional values
of t where the formula for a derivative fails, t has zero speed almost
everywhere on their preimage by the one-dimensional area formula.
One can also use piecewise smooth branches and take one-sided derivatives
at isolated corners. Compact path images keep |Q| away from 1.

Consequently

    dF ≥ hypot(Δℓ, ΔZ),    dG ≥ hypot(ΔH, ΔX, ΔZ).

Equality holds whenever the straight segment of the corresponding unfolded
coordinates stays in its allowed open region. The inverse above then lifts
the segment. We make no general assumption that an infimum is attained.

For the points F(½,0), F(½,1), let a=cos(1)/√π and b=−sin(1)/√π.
Here B(t)=(at,bt,0). In F use Z=0. In G also use X=aH(t)/H(1).
This stays within |a| < ½ of at. Both segments lift. Since H′ varies
and v ↦ hypot(a,v) is strictly convex, integrating hypot(a,H′) gives
a strictly larger value than hypot(a,H(1)). The approximate distances
are 0.753863307 for the chord, 0.757281732 in G and 0.757862242
in F. The source distance is 1.

## 3. What is the area of a square?

For a rectangle with sides parallel to the input axes write Δf for the
increase in f(σ−½) across its σ interval and Δℓ for the increase in ℓ
across its t interval. Its surface area and the area of the flat
parallelogram formed by its four corner images are respectively

    area on F = Δf Δℓ
    corner area = Δf hypot(|ΔC|, Δq).

Indeed, in the unfolded strip each vertical slice has width Δf. Directly,
the σ derivative is parallel to the third axis, so Bz′ cancels in
the square root of the Gram determinant, leaving f′(σ−½) ℓ′(t).
Apply the [area formula for Lipschitz maps, Theorem 1](https://web.math.ucsb.edu/~kcraig/math/260R_S26/The_Area_Formula_for_Lipschitz_Maps_Notes.pdf#page=2)
on the compact rectangle. Injectivity gives multiplicity one. Projecting
the other side of the corner parallelogram perpendicular to the third
axis gives the second formula. Corner area never exceeds surface area.

| Input before mapping | Surface | Corners |
|---|---:|---:|
| [0,1] × [0,1] | 0.350221145 | 0.348373169 |
| Side 0.25 centered at (½,1.5) | 0.066879555 | 0.065878063 |
| Side 2π centered at (½,1,000,000) | 6.640538625 | 0.013092124 |

The second surface exceeds the input area 0.0625. In the third example
the surface-to-corners ratio is about 507.216. In [Shapes](shapes.html#square)
the axis-aligned square has radius 0.93, so r=0.93√2. Expanded sends
(x,y) to F(½+x,15y), giving Δf=tanh(r/2) and |t| ≤ 15r/2.
The area is approximately 7.889748608. The perimeter route between the
25% and 75% markers measures a length along two edges.

In contrast, an entire square drawn in the unfolded strip preserves area
r² and all its internal straight distances. The supremum possible side
is 1, unattained. A vertical central chord has length at least r at any
orientation, and each open vertical slice has length 1. For the reverse
bound take T=(2m)² and any fixed interval [T−b,T+b]. Here Ux(T)=1−m
and the Sacks phase at T is a whole number of turns. On this interval
D′=O(1/√T) on each smooth piece by differentiation. Thus Re D tends
uniformly to 1/√π+½, Bz has vanishing oscillation and ℓ′ tends uniformly
off corners to 1/√π+½ since C′=(A′−iA)exp(−it). Taking b=1 gives more
than enough horizontal length for any fixed r<1. The common vertical
overlap exceeds r eventually, so an axis-aligned square fits.

On the same sequence with b=π, the phases exp(−it) at the endpoints
agree. Thus the corner area for an input square of side 2π centered
at (½,T) is O(1/√T), while its surface area approaches
2π tanh(π)(1/√π+½). The ratio is unbounded.

## 4. A family of shortcuts

For integers k ≥ 10 put m=k², R=2m+1, T=R², L=2πk. Compare
F(½,T) and F(½,T+L). The source distance is L. Let ρ=1/√π−½ > 0.
We claim

    d₄ = O(1/k),    dF = 2πρk + O(1),    dG = 4ρk + O(1).

For t=T+u, 0 ≤ u ≤ L, the spiral steps right once and then up.
Since L < 2m+3, the interpolation is exactly

    U(t) = (m+min(u,1), −m+max(u−1,0))
    α = 2πu/(√t+R)
    D(t) = exp(iα)/√π − U(t)/√t.

Uniformly D=ρ+i/2+O(1/k) and D′=O(1/k²) off the corner since
|U′|=1 and α′=π/√t. Write φ=arg(ρ+i/2). For large k,

    A=ρ exp(iφ)+O(1/k),    A′=O(1/k²),
    C′=−iρ exp(i(φ−t))+O(1/k).

The phases at the two ends agree. Hence ΔC and ΔZ are O(1/k),
while q′=O(k⁻⁸). This proves the chord bound.

**The two straight segments really fit.** On this interval α ≤ π²/k < 1
and 0.49 < Ux/√t < 0.51. As cos(1)/√π > 0.30,
|Bx| ≤ |Re D| < 0.21. Also

    Bz′ = (√π cos α − Uy′)/√t + Uy/(2 t^(3/2)).

Since |Uy| ≤ m, |Bz′| is bounded by 1.78/R for
0<u<1 and 0.78/R afterwards, when Uy′=1. The oscillation of Bz
is at most (1+0.78L)/R < 0.27. Thus both Bx and Bz have oscillation
less than ½. Interpolate Z linearly in ℓ on F, and X and Z linearly
in H on G. Each interpolation stays between the corresponding endpoint
values, hence inside the open bounds of section 2. Both distances
are therefore exactly the corresponding lower bounds there.

**Take the limit.** Integrating the estimates for C′ gives

    Δℓ = ρL + O(1)
    ΔH = ρ ∫[T,T+L] |cos(φ−t)| dt + O(1) = 4ρk + O(1).

The reverse triangle inequality for norms justifies both speed
approximations even at zeros of the cosine. Each full turn contributes
four units to the last integral. Substituting ΔX, ΔZ = O(1/k) proves the
claims. Thus dG/dF tends to 2/π along these pairs, even though both
intrinsic distances diverge.

| k | d₄ | dF | dG | dG/dF |
|---:|---:|---:|---:|---:|
| 10 | 0.298479 | 4.013211 | 2.588371 | 0.64496269 |
| 30 | 0.083970 | 10.139720 | 6.460847 | 0.63718196 |
| 100 | 0.024396 | 39.740081 | 25.299917 | 0.63663476 |
| 300 | 0.008099 | 120.797303 | 76.901995 | 0.63662013 |
| 1,000 | 0.002428 | 403.255886 | 256.720692 | 0.63661983 |

**Infinite measures in a bounded box.** On any finite t interval take
all real σ on F, and all real σ and h on G. Their intrinsic area and
three-dimensional volume are Δℓ and ΔH respectively. In the unfolded
coordinates each section at fixed t is an open interval of length 1 on F,
or an open unit square in (X,Z) on G. Equivalently, the three derivative
columns of G give the volume Jacobian f′(σ−½) f′(h) H′(t). The first and
third coordinate directions account for the two f′ factors. The remaining
orthogonal component is the speed of (By,q). Apply the area formula on
compact boxes and exhaust the parameter ranges. Each f′ integrates to 1.
The growing windows above already force infinite total area and infinite
total three-dimensional volume. These are intrinsic measures in their own
dimensions, distinct from the four-dimensional volume of the enclosing box.

## 5. A circle at the boundary

Take the closure of the union of just these center-line windows.
Its intersection with Q=1 is exactly the circle |C|=ρ, Z=½, Q=1.
Any sequence approaching Q=1 must have k tending to infinity. Uniformly
within a window, C=A₀ exp(−it)+O(1/k) with A₀=ρ exp(iφ), Z=½+O(1/k),
and Q=1+O(k⁻⁴). Conversely choose the required phase in the first
full turn of each window to approach any prescribed point on that circle.
No point at Q=1 belongs to the original image.

For a continuous real function ψ on this compact closure, the means

    (1/L) ∫[T,T+L] ψ(F(½,t)) dt

converge to the uniform circle mean of ψ(ρ cos θ,ρ sin θ,½,1).
Uniform continuity permits the replacement above with o(1) error.
For Lipschitz ψ the error is O(1/k). The replacement makes k complete
turns at constant angular speed. For example the mean of Bx² tends to
ρ²/2. This is a result for uniform sampling in t on these windows.
It makes no assertion about arbitrary heights or about travel in physical space.

## Reproduction and scope

Save the [checker](data/geometry-check.py.txt) as geometry-check.py and run
`python3 geometry-check.py` with assertions enabled. It uses Python 3.9+
and the standard library. The decimals are floating-point estimates, not
certified intervals. The proofs above do not rely on quadrature.
Compare [the surface map](puss.md) and [the interactive demonstration](geometry.html#shortcuts).
Suggestions and corrections are welcome via [public issues](https://github.com/jiri-god/princ-prime-math-lab/issues).

Text and original illustrations © Jiří Princ · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
[Project source and license](https://github.com/jiri-god/princ-prime-math-lab).
