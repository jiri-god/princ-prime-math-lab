# Arithmetic & Integration in PUSS

Jiří Princ with Codex · Princ Prime Math Lab · December 16, 2026
Draft for independent review. This note has not been peer reviewed.

[Interactive calculator](arithmetic.html) · [PUSS definition](puss.md) · [Three-input geometry](geometry.md) · [Python 3 checker](data/arithmetic-check.py.txt) · [Review prompt](arithmetic-prompt.txt)

How can we add on a curled number line? Keep the numbers. Give each a unique address. Read two addresses, add the numbers and find the address of the answer. In this example the whole four-dimensional address space has volume 2, even though its inputs range freely over four real coordinates. We choose a particular correspondence with the quaternions. The products and integration rules below are consequences of this choice and standard mathematics.

## 1. Addresses

Use the fully tilted PUSS displacement B(t) of [Geometry, §1](geometry.md). For completeness, on the positive integers start the counterclockwise square spiral U at (0,0) at 1. Step right to 2, then up to 3. Turn left whenever possible, leaving all visited points behind. For n ≥ 2 choose m with (2m−1)² < n ≤ (2m+1)². With d = 2m and j = (2m+1)² − n its position is

    0  ≤ j < d      (m−j, −m)
    d  ≤ j < 2d     (−m, −m+j−d)
    2d ≤ j < 3d     (−m+j−2d, m)
    3d ≤ j < 4d     (m, m−j+3d).

Interpolate U linearly. Write planar pairs as complex numbers. For t ≥ 1 and angles in radians set

    D(t) = exp(2πi√t)/√π − U(t)/√t
    C(t) = Re(D(t)) D(t) exp(−it) / |D(t)|, with C=0 at D=0
    B(t) = (Re C(t), Im C(t), Im D(t)).

Extend B linearly from zero to B(1) on [0,1] and by oddness for negative t. This B is bounded. Indeed |U(n)| ≤ √2 m ≤ √n on each ring and the bound extends by concavity of the square root. It is also locally Lipschitz. For the factor Re(z) z/|z|, subtract the real parts first. The remaining difference of unit vectors, multiplied by the smaller modulus, is at most twice the distance between the arguments by the triangle inequality. This also handles a zero by continuity.

For a real t and real a, b, c write a quaternion w = t + ai + bj + ck. Define

    f(v) = ½ tanh v,     q(t) = (2/π) atan t,
    J(w) = (Bₓ(t) + f(b), Bᵧ(t) + f(c), Bz(t) − f(a), q(t)).

The real number n stays at E(n) = J(n) = F(½,n). More generally

    J(t + ai)      = F(½ − a,t),
    J(t + ai + bj) = G(½ − a,t,b).

In particular, for a complex s = σ + it the input is w = (s − ½)/i. The sum of two such w values corresponds to s₁ + s₂ − ½ on the s plane. The calculator operates on w. The separate artistic Free projection is not involved.

**Image and inverse.** Let (X,Y,Z,Q) be a proposed address. Require |Q| < 1 and put t = tan(πQ/2). Define (u,v,r) = (X,Y,Z) − B(t). Exactly those addresses satisfying |u|, |v|, |r| < ½ are allowed. The other inputs are

    a = −atanh(2r),    b = atanh(2u),    c = atanh(2v).

All forward and inverse functions are continuous on their domains. The inequalities define an open bounded set Ω, and J maps all of four-space homeomorphically onto Ω. Four coordinates are essential to this construction. The interactive display uses a view of X, Y, Z plus a separate scale for Q. Coinciding marks in a single view do not prove equality.

## 2. Which multiplication?

Identify a quaternion with a pair (t,v), v = (a,b,c). Use ordinary vector addition and Hamilton's product

    (t,v)(u,w) = (tu − v·w, tw + uv + v×w).

This is the usual quaternion convention with ij = k, ji = −k. See [MathWorld, Quaternion](https://mathworld.wolfram.com/Quaternion.html). With conjugation (t,v) ↦ (t,−v), the product with the conjugate is t² + |v|² in either order. The inverse of a nonzero y is its conjugate divided by this scalar. Right division x y⁻¹ solves u y = x. Left division y⁻¹ x solves y u = x. For x = i, y = j these answers are −k and k. Division by zero does not determine a unique quotient.

For each operation ★ define the corresponding operation on addresses by

    J(x) ★Ω J(y) = J(x ★ y).

This is well defined by injectivity. The usual algebraic identities transfer by applying the inverse. For example, 2 and 3 add to the existing address of 5. q(1) + q(1) would be 1. The actual last coordinate of the sum is q(2) ≈ 0.704833. Componentwise addition in ambient four-space fails even to stay in Ω.

**A second addition on the line.** Use signed distance along the prescribed centre line from 0, ℓ₄(t) = ∫₀ᵗ v₄(u) du. This measures the walk along J(t), without taking a shortcut. It is an odd, strictly increasing homeomorphism of the real line. Oddness of J gives even speed almost everywhere, and v₄ ≥ q′ > 0. By [Zero speeds, §§2–3](zero-speeds.md), v₄(t) = G(√t) + O(1/√t) for large t, with G there of period 2 and mean c > 0. Substituting r = √t and integrating the bounded primitive of G − c by parts gives ℓ₄(t) = ct + O(√t) as t tends to infinity. Adding distances transports the sum to ℓ₄⁻¹(ℓ₄(t) + ℓ₄(u)). At t = 2 and u = 3 the distances are about 2.9114911024 and 4.6027434445, giving label 6.1837677542. The calculator uses ordinary addition of labels.

The geometry alone does not choose this algebra. The opposite product x ⋆ y = yx agrees with Hamilton multiplication on every complex slice generated by a single imaginary unit. It interchanges ij and ji. Even the choice of addition can be varied if we only insist on preserving the real line. For λ ≥ 0 let

    H(t,v) = (t, (1 + λ|v|²)v).

This is a homeomorphism fixing the real axis because the radius runs continuously and strictly increasingly from 0 to infinity. Use J composed with H in place of J to transport all the operations. With λ > 0 the sum of two copies of J(i) changes. Indeed if r + λr³ = 1, the new result is J((2r + 8λr³)i), whereas the old result is J(2i). This example changes the standard complex addition already on the i plane. It would be excluded by requiring agreement there. Agreement on that plane alone does not force the entire extension.

## 3. A short axis and its two walls

At t = b = c = 0 the Z coordinate alone is nonzero except at the origin. Write r and s for two such Z coordinates. The [addition formula for tanh](https://dlmf.nist.gov/4.35#E3) gives

    r ⊕ s = (r + s)/(1 + 4rs),      |r|, |s| < ½.

For instance the four-coordinate distance from J(0) to J(i) is f(1) ≈ 0.380797. After adding J(i) to both endpoints it is f(2) − f(1) ≈ 0.101217. The ordinary Euclidean chord in the image is not invariant under these translations. Distances alone do not define multiplication.

There is no continuous extension of this addition to all pairs of points in the closure of Ω. As n grows, J(ni) tends to the lower Z wall and J((d−n)i) to the upper Z wall, independent of fixed d. The sum is always J(di), different for d = 0 and d = 1. Thus even a single pair of boundary points has no common limiting sum. A floating-point value at a wall can also be the rounded image of a finite input. The calculator retains the inputs and computes on them directly. It does not feed rounded addresses back into the inverse.

## 4. Two measures

At each fixed Q in (−1,1) the three remaining coordinates fill an open cube of side one centred at B(t). By Fubini, the four-dimensional Lebesgue volume of Ω is exactly 2. The image of [−r,r]⁴ for r ≥ 0 has slices of side 2f(r) = tanh r over a Q interval of length 2q(r). Its volume is

    V(r) = (4/π) atan(r) tanh³(r).

The centre moves with Q, but translations preserve slice volume. The calculation uses no smoothness of B beyond measurability and uses the order of the scalar maps. The three-input image G has zero four-dimensional volume by slicing, while its own three-dimensional volume is infinite. In fact its volume element on parameters (t,b,a) is f′(b) f′(a) times √(Bᵧ′(t)² + q′(t)²). This follows by eliminating the X and Z components in the t derivative using the other two tangent vectors. Integrating out a and b leaves exactly the divergent sheet-length integral in [Geometry](geometry.md).

The absolute Jacobian of J exists almost everywhere. Expand the determinant along the Q row. It contains only q′(t) in the first column and all derivatives of B disappear. The result is

    W(t,a,b,c) = q′(t) f′(a) f′(b) f′(c),
    q′(t) = 2/[π(1+t²)],     f′(v) = ½ sech² v.

Equivalently, integrate first in a,b,c by separate one-dimensional substitutions and a translation, then in t. Thus for nonnegative measurable functions, or absolutely integrable functions for the indicated measures,

    ∫Ω g(P) dP = ∫ℝ⁴ g(J(w)) W(w) dw,
    ∫ℝ⁴ h(w) dw = ∫Ω h(J⁻¹(P)) / W(J⁻¹(P)) dP.

These are different questions. Uniform input volume carries a reciprocal weight in the image. In one dimension the inverse weight is dt/dQ = (π/2)(1+t²). On [−r,r] the integral of 1 in dt is 2r, while the integral of 1/(1+t²) in dt is 2 atan r. In the limit the first diverges and the second equals π, since after substitution its density in Q is constant π/2. Neither integral measures the arc length of the real curve in the four-coordinate metric.

## 5. Numerical limits

The viewer draws the central line from −8 to 8 and nearby fixed-a curves, then adds explicit points for the selected inputs and result. The ribbon is a finite sampling of this sheet. It does not depict the whole four-dimensional region. The volume illustration shows the central cube, its limiting outline and the lit range of Q. The formulas use ideal real arithmetic. The interactive controls restrict each source component to zero or absolute values in [10⁻¹²,1000] and each result component to absolute value at most one million. Values round on screen and close inputs may have indistinguishable displayed addresses. The Python examples use only the standard library and provide checks rather than a proof of the identities.
