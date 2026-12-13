# Zero speeds · A bound for the first trillion zeta heights

Princ Prime Math Lab · Author’s preprint · Version 1 · Not peer reviewed

[Reading view](zero-speeds.html) · [Independent review prompt](zero-speeds-prompt.txt) · [Numerical checker](data/zero-speeds-check.py.txt) · [Animation](unfold.html)

## Statement

Let γ₁ ≤ γ₂ ≤ … be the positive imaginary parts of the nontrivial zeros of the Riemann zeta function, repeated according to multiplicity. For each of the three speeds v defined below, put J = 10¹². Then

    |(1/J) Σ_{j=1}^J v(γⱼ) − c| < 0.000098297,
    c = 0.436122457203317… .

In particular **each of the three means lies strictly between 0.43602416 and 0.43622076**. The result uses one certified zero count at a large height, one at 14 and an explicit estimate between them. The calculation of an individual zero below is optional.

The speeds describe how fast a curve moves as the height parameter changes. Each zero supplies a sampling height. No real part of a zero enters the bound. The four-dimensional curve has σ = ½ by definition. The argument does not assume the Riemann hypothesis. It gives no bound on a zero’s displacement from the critical line, on consecutive gaps or on how many twin primes exist.

## 1. The curve and its three speeds

All angles are in radians and log is natural. Identify the plane with the complex numbers. Use the counterclockwise square spiral U(1)=0, U(2)=1, U(3)=1+i with successive run lengths 1,1,2,2,3,3,… in directions right, up, left, down, repeating. Interpolate linearly between consecutive integers. For t ≥ 1 define

    a = 1/√π,     D(t) = a exp(2πi√t) − U(t)/√t = x(t) + iy(t),
    K(D) = xD/|D| for D ≠ 0,     K(0) = 0,
    C(t) = exp(−it) K(D(t)),     q(t) = 2 atan(t)/π.

In [PUSS](puss.md) the center line is (Re C, Im C, y, q). At a fixed t changing σ adds ½ tanh(σ−½) to y. Flattening the surface gives coordinates (ℓ,Z) with Z = y + ½ tanh(σ−½) and dℓ² = |dC|² + dq². The three speeds, all per unit t, are

    v₃ = √(|C′|² + y′²),         projected center line,
    v₄ = √(|C′|² + y′² + q′²),   full center line,
    vℓ = √(|C′|² + q′²),         horizontal motion on the strip.

Use right derivatives, including at a corner. A left derivative at a corner would give the same bounds. The strip's center line itself has speed v₄. We average instantaneous speeds with equal weight per ordinate. Averaging the lengths between samples or dividing a total length by elapsed height would be different operations.

## 2. A common slowly changing quantity

Put f(t) = |x(t)|. We will use the two bounds

    |f′(t)| ≤ 3.28/√t almost everywhere,
    |v(t)−f(t)| ≤ 5/√t at every t ≥ 3.

For integer t on ring m, |U| ≤ √2 m and t ≥ (2m−1)²+1 ≥ 2m². The origin also satisfies |U| ≤ √t. Convexity of the norm and concavity of the square root extend the bound through the linear interpolation. On an open step |U′|=1 and

    D′ = i√π exp(2πi√t)/√t − U′/√t + U/(2t^(3/2)).

Consequently |D′| ≤ (√π+1+½)/√t < 3.28/√t. The estimate extends to either one-sided limit. The absolute value preserves local absolute continuity, which gives the claim for f.

For D ≠ 0 put e=D/|D|. The vectors x′e and xe′ are perpendicular in the real plane. Since |e′| ≤ |D′|/|D|,

    |K′|² + y′² = x′² + x²|e′|² + y′² ≤ 2|D′|².

Here K′ denotes the derivative of K(D(t)). This argument also bounds the differential of K away from zero. Integrating on line segments, splitting at zero when necessary, gives a global Lipschitz bound since |K(D)| ≤ |D|. If D(t)=0 and V=D′₊(t), positive homogeneity and continuity give K(D(t+h))/h → K(V) as h decreases to zero. Then |K(V)|² + (Im V)² = |V|². The left derivative would be −K(−D′₋(t)). In particular we need no global nonvanishing assertion about D.

In C′ = exp(−it)(−iK + K′) the first part has magnitude f. Comparing the speed vectors with that first part by the reverse triangle inequality, and allowing the other components, gives

    |v−f| ≤ √2 |D′| + q′,
    q′ = 2/[π(1+t²)] ≤ (2/(π·3^(3/2)))/√t for t ≥ 3.

These bounds give the second claim, including at all sampling heights.

## 3. One period of the limiting square

Let L(u) traverse the boundary of the square [−½,½]² at unit speed starting at (½,−½) and moving left, up, right, down. Extend L periodically with period 4. Set r=√t, Q(r)=L(2−2r) and

    G(r) = |a cos(2πr) − Re Q(r)|.

This function has period 2. We first prove the uniform comparison

    |f(t)−G(√t)| ≤ (√2+1+1/√2)/√t < 3.122/√t.

Choose an integer m ≥ 1 with 2m−1 ≤ r ≤ 2m+1. Write s=2m+1−r and j=(2m+1)²−t = 4ms+s(2−s). Going backwards from the last integer of the ring, U(t) agrees with 2m L(j/(2m)) through 0 ≤ j ≤ 8m−1. The successive coordinates are (m,−m), (−m,−m), (−m,m), (m,m) and (m,−m+1) at j=0, 2m, 4m, 6m and 8m−1. On the last unit step the two paths interpolate from the same point to (m−1,−m+1) and (m,−m), so the error is at most √2.

Replacing j by 4ms costs at most s(2−s) ≤ 1 by the unit-speed parametrization. Also L(2s)=Q(r) by periodicity. Replacing the scale 2m by r costs at most 1/√2 because |2m−r| ≤ 1. Divide the total by r and use the reverse triangle inequality for the absolute values.

To compute the average c of G, put r=N+z/2 for successive integers N and 0 ≤ z ≤ 2. The real part of Q equals (−1)^(N+1) times

    L₀(z) = ½ for 0 ≤ z ≤ 1,     L₀(z) = 3/2 − z for 1 ≤ z ≤ 2.

Averaging the two signs uses (|u+w|+|u−w|)/2 = max(|u|,|w|). Thus

    c = ½ ∫₀² max(|a cos(πz)|, |L₀(z)|) dz
      = a(1+sin(πα))/π + ¼ − α/2,
    α = arccos(√π / 2)/π.

On [0,1] the two functions cross at α and 1−α. On [1,2], with v=|z−3/2|, we have a sin(πv) ≥ 2av ≥ v by concavity. Integrating gives the stated expression.

Define H(r) = ∫ from √3 to r of (G(u)−c) du. It is periodic because the integrand has mean zero. We have |G−c| < 1 since 0 ≤ G ≤ a+½ and 0.43612 < c < 0.43613. We may choose the shorter interval modulo 2 in H, so |H| ≤ 1. With dt=2r dr, integration by parts gives

    |∫ from 3 to X of (G(√t)−c) dt|
      = |2√X H(√X) − 2∫ from √3 to √X H(r) dr| ≤ 4√X.

The integral of 3.122/√t costs at most 6.244√X. For every X ≥ 3 we may therefore use

    |A(X)| ≤ 11√X,     A(X) = ∫ from 3 to X of (f(t)−c) dt.

## 4. Transfer to the first trillion heights

Let N(t) count all nontrivial zeros with 0 < Im ρ ≤ t, with multiplicity. Use

    T = 267653395648.63,     J = 10¹²,
    M(t) = t log(t/(2πe))/(2π),     R(t) = N(t)−M(t).

The [checker](data/zero-speeds-check.py.txt) verifies N(14)=0 and N(T)=J by the full-strip zero-count routine in [FLINT via python-flint](https://python-flint.readthedocs.io/en/latest/arb.html). These are the only computational facts about specific zero counts needed for the bound. The procedure checks interval results for exact equality with those integers. It does not construct the list of the preceding trillion zeros.

For t ≥ e, [Hasanalizade, Shen and Wong, Corollary 1.2, equation (1.5)](https://arxiv.org/pdf/2107.06506#page=2) gives

    |R(t)| ≤ 0.1038 log t + 0.2573 log log t + 9.3675.

On [3,T] the right side is at most its value at T, below 12.941. Use |R| ≤ 14. Also M′=log(t/(2π))/(2π) has absolute value below 4 there, and M″=1/(2πt). Split the error into three terms.

**Smooth part.** Integration by parts with A(3)=0 gives

    |∫₃ᵀ (f−c) dM| ≤ 44√T + ∫₃ᵀ 11√t/(2πt) dt
                   ≤ 11(4+1/π)√T.

**Counting error.** R has bounded variation on this finite interval. The integrand f−c is continuous and locally absolutely continuous. Since |f−c| < 2 and |R| ≤ 14, the two endpoint terms total at most 56. This gives

    |∫_(3,T] (f−c) dR| ≤ 56 + 14 ∫₃ᵀ 3.28/√t dt
                        ≤ 56 + 14·6.56√T.

**Speed error.** For 14 ≤ t ≤ T we have M(t) ≤ 4t, so N(t) ≤ 4t+14 ≤ 5t. Below 14 the count is zero. Partial summation gives

    Σ_{0<γ≤T} 5/√γ
       = 5N(T)/√T + (5/2) ∫₃ᵀ N(t) t^(−3/2) dt
       ≤ 50√T.

The integral against dN counts all positive ordinates with multiplicities. Combining the bounds,

    |Σ_{0<γ≤T} (v(γ)−c)|
       ≤ [11(4+1/π) + 14·6.56 + 50]√T + 56
       < 190√T.

The last constant is chosen conservatively. Dividing by J gives 190√T/J < 0.000098297. The common interval in the statement rounds its endpoints outward. The calculation uses neither pair correlations nor the real parts of the zeros.

## 5. One sample, separately

The checker additionally brackets the trillionth positive ordinate with N(267653395648.62)=J−1 and N(T)=J, then isolates the single indexed zero using [FLINT](https://flintlib.org/doc/acb_dirichlet.html). Its height is about 267653395648.6259482421. The corresponding 4D speed at σ = ½ is about **0.34751301095**. It need not resemble the mean. For this single evaluation D ≠ 0 is checked by interval arithmetic. Writing C = x exp(i(arg D−t)) gives

    |C′|² = (x′)² + x²(Im(D′/D)−1)².

Run the checker with assertions enabled, using Python 3 and python-flint (tested with version 0.8.0, precision 128 bits).

    python3 zero-speeds-check.py.txt

It verifies interval bounds for the constants, counts and one local speed. The mathematical arguments in sections 1–4 require independent review. Related work on estimating sums over ordinates includes [Brent, Platt and Trudgian](https://arxiv.org/abs/2009.13791). Here the oscillating function f is controlled directly by its primitive and variation.

[Independent review](zero-speeds.html#review) · [Public reports](https://github.com/jiri-god/princ-prime-math-lab/issues)
