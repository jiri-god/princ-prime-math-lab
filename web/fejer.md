# A Fejér window for twin primes

Princ Prime Math Lab · Technical research note for independent review

[Reading view](fejer.html) · [Review prompt](fejer-prompt.txt) · [Arithmetic bound checker](data/fejer-check.py.txt)

## The question and the claim

Given an integer n ≥ 30 divisible by 6, can a finite expression in the complex zeros of the Riemann zeta function decide whether both n−1 and n+1 are prime?

The proposed test compares a certified approximation to S(n) with 7/4. The bounds claimed for the exact score are

- **Both prime** implies S(n) > 1.96.
- **Any other pair** implies S(n) < 1.735031.

The finite spectral cutoff below leaves room for an additional absolute numerical error of at most 0.01. A score above 1.75 then indicates a twin pair. This is a pointwise test. It gives no lower bound for the number of such pairs and no general speed advantage over testing two integers. The argument has not been peer reviewed.

## 1. Calibrate the target pair

All logarithms are natural. Put

    x = √(n²−1)                 ℓ = log x
    δ = atanh(1/n)             U = max(32768, 2n)
    B = π/(3δ)                 sinc(t) = sin(t)/t, sinc(0) = 1
    g(v) = sinc²(πv/(6δ)) exp(−v²/4)
    c = π√(n−1) / [log(n−1) g(δ)]
    ĥ(ξ) = c [g(ξ−ℓ) + g(ξ+ℓ)].

Use the angular-frequency convention ĥ(ξ) = ∫ h(t) exp(−itξ) dt over the real line. Inversion uses h(z) = (1/(2π)) ∫ ĥ(ξ) exp(izξ) dξ. The inverse of sinc²(Bξ/2) is the unit-mass triangle max(0, 1−|t|/B)/B. The inverse of exp(−ξ²/4) is exp(−t²)/√π. The product in frequency gives their ordinary convolution. The two translates supply the phases exp(±iℓz), giving

    h(z) = 2c cos(ℓz)/(B√π) ∫_{−B}^{B} (1−|v|/B) exp(−(z−v)²) dv.

This entire even function decays rapidly in every fixed horizontal strip. For m ≥ 2 define direct and reflected weights

    v₋ = log(m/x)               v₊ = log(mx)
    W₋(m) = c log(m) g(v₋)/(π√m)
    W₊(m) = c log(m) g(v₊)/(π√m)
    C₂,₃(n) = Σ_{p∈{2,3}, e≥1, p^e≤U} (W₋(p^e) + W₊(p^e))/e.

Neither target is divisible by 2 or 3. This correction can be generated without any target primality labels.

## 2. Two expressions for the score

Let ψ denote the digamma function, ρ a nontrivial zeta zero counted with multiplicity, and Λ the von Mangoldt function. The Guinand–Weil explicit formula gives

    S(n) = h(i/2) + h(−i/2)
         + (1/(2π)) ∫_{ℝ} h(t) [Re ψ(1/4 + it/2) − log π] dt
         − Σ_ρ h((ρ−1/2)/i) − C₂,₃(n)

         = Σ_{m≥2} [Λ(m)/log m] [W₋(m) + W₊(m)] − C₂,₃(n).

In [Lemma 5](https://arxiv.org/pdf/1309.1526#page=7), Carneiro, Chandee and Milinovich state the ordinate version under RH. The proof gives the unconditional identity used here, with h((ρ−1/2)/i) and multiplicities. The authors use cycles, so ĥ_cyc(ν) = ĥ(2πν). Their samples at ±log(m)/(2π) become ĥ(±log m), with the coefficient 1/(2π) unchanged. The term −ĥ(0) log π/(2π) is included in our integral.

The prime terms enter the formula for the zero sum with a minus sign. Rearrangement gives the poles plus the integral minus the zero sum on the analytic side. Evenness combines two equal frequency samples to give 1/π on the arithmetic side. Each sample already contains both translates of g. Finally subtract C₂,₃ on both sides.

A prime power m = p^e contributes multiplier 1/e. Other integers have multiplier zero. Every remaining arithmetic term is nonnegative. At the two targets v₋ equals −δ and +δ, so the direct weights are 1 and

    λ = log(n+1) √(n−1) / [log(n−1) √(n+1)].

Here λ > √(29/31) > 0.96, and λ < 1 since log(t)/√t decreases for t ≥ 29. This gives the lower bound for twins. Otherwise the two direct terms sum to at most 1.5. We must also bound all other contributions, including the reflected terms at the targets.

## 3. Bound the direct tail and the entire reflected sum

The normalized kernel is

    K(u) = 4 sin²(πu/6)/u²,    K(0) = π²/9,    K(±1) = 1.

Each W is K(v/δ) times [log m/log(n−1)] √((n−1)/m) exp((δ²−v²)/4), with the corresponding v. For v = v₋,

    (m−x)²/(v/δ)² = (xδ)² exp(v) sinhc²(v/2).

Use sinhc(y) = sinh(y)/y with continuous value 1 at zero. Its power series gives sinhc(y) ≤ exp(y²/6). Also xδ ≤ 1, δ ≤ n/(n²−1), and log m/log(n−1) ≤ 1.01 + |v|/log 29. Applying K(u) ≤ 4/u² gives

    (m−x)² W₋(m)
      ≤ 4·1.01 exp(1/(4·29²) + (1/2 + 1/log 29)|v| − v²/6) < 12.

For |j| = |m−n| > 500, use n−x < 1/59 to get W₋(m) ≤ 13/j². Substitution of mx² in the direct bound gives W₊(m) ≤ 12x/(mx²−x)². Summing this from m = 2 using Σ 1/m² < 1 gives less than 13/x³ < 14/n³.

After correction, only offsets j ≡ ±1 modulo 6 can contribute for m ≤ U. For the direct tail start at 503 and 505 on each side and bound the series by their first terms and integrals with spacing six. For m > U add a bound over all integers. The combined bound, including reflection, is

    F(n) = 26 Σ_{a∈{503,505}} [1/a² + 1/(6a)] + 13/(U−n) + 14/n³.

## 4. Bound the remaining direct terms

### Uniform range, n ≥ 100,000

Apply Poisson summation to the comparison kernel K alone, before the Gaussian and logarithmic change of variable. In angular frequency,

    K̂(ξ) = (2π²/3) max(0, 1−3|ξ|/π),
    Σ_k K(6k+r) = (1/6) Σ_m exp(2πimr/6) K̂(2πm/6),   r = ±1.

The periodized sum converges uniformly on one cell by quadratic decay. Integrating over the cell gives the displayed Fourier coefficients. The first nonzero frequencies ±π/3 hit the endpoints of the triangle, where its value is zero. Higher frequencies fall outside the support. Thus each class contributes K̂(0)/6 = π²/9. Together they give 2π²/9, of which the two targets account for 2.

There are 332 offsets j ≡ ±1 modulo 6 with 5 ≤ |j| ≤ 500. With m = n+j and u = v₋/δ, expansion of log(1+j/n) gives |u−j| ≤ (j²+2)/n. The segment between j and u stays outside |t| < 0.99|j|. Differentiating K gives |K′(t)| < 4/j² there. Each of the logarithm, square root and Gaussian factors is at most 1+(|j|+1)/n, so their product is at most 1+4(|j|+1)/n.

    Near(n) ≤ [2π²/9 − 2 + 332·4·(1+2/25)/n] [1+4·501/n]
    S(n) ≤ 1.5 + Near(n) + F(n) < 1.729279   for non-twins.

### Finite range, n = 30, 36, …, 99,996

The [checker](data/fejer-check.py.txt) uses 100-bit Arb interval arithmetic. For each of these 16,662 centers it omits both targets from the nearby sum. It includes direct weights at 2 ≤ |m−n| ≤ 500 with m ≥ 2. It drops multiples of 2 or 3 after correction. Among multiples of 5 or 7 it keeps only powers of that prime with weight 1/e. For other possible terms it uses multiplier 1. It adds 1.5 and F(n).

At n = 36 the coarse upper bound is about 1.751871. The second pass includes direct and reflected terms through 32,768, with the direct targets still covered by 1.5 and both reflected targets given multiplier 1. For the two remaining tails, partition the logarithmic variable into unit blocks starting at v = log(32768/x) and v = log(32768x). Bound their respective counts by 3x exp(v) and 3 exp(v)/x. The geometric upper bounds used by the checker each have

    first term = (15 exp(1/2)/n) (2.02+v) exp(v/2−v²/4) / v²
    ratio      = exp(1/2−(2v+1)/4).

This produces the largest upper bound used in the finite pass, 1.735030369018 rounded upward. This number bounds a hypothetical non-twin score. It is not the measured score at 36.

Run with Python 3, python-flint and assertions enabled.

    python3 data/fejer-check.py.txt

The script checks arithmetic constants and finite upper bounds. It does not evaluate the zeta zeros, certify the explicit formula, derive the inequalities, test the target pair or reproduce the spectral table.

## 5. Finite spectral evaluation

Use T = ceil(B + 4√(log n)). Keep both poles, the exact correction, the integral on [−T,T] and **all** nontrivial zeros with |Im ρ| ≤ T, including multiplicity. For ρ = β + iγ the test argument is γ + i(1/2−β). A list of positive ordinates alone needs a proof of completeness and location on the critical line through T before it can stand for this sum.

For u > B and |y| ≤ 1/2 the triangle integral gives

    |h(u+iy)| ≤ E(u) = 2c cosh(ℓ/2) exp(1/4−(u−B)²) / √π.

With N(u) counting positive ordinates through u, use N(u+1)−N(u) < 20 + log(u+1) for u ≥ 3 and the digamma envelope 11 + log(1+u). For the zero count see [Hasanalizade, Shen and Wong, Corollary 1.2](https://arxiv.org/pdf/2107.06506#page=2). Summing over successive unit intervals bounds the omitted zero and integral terms together by

    E(T) [2(20+log(T+1)) + (11+log(T+2))/π]
    / [1 − (1+1/T) exp(−2(T−B)−1)].

For the stated T the prefactor in E is at most 2n, its exponential decay factor at most n⁻¹⁶, the square bracket in the numerator below 100n and the denominator above 1/2. This gives a total truncation error below 400 n⁻¹⁴. Include rounding, quadrature and zero-location errors separately in the 0.01 numerical budget. An interval crossing the threshold calls for a tighter enclosure.

## 6. Five spectral examples

These runs used individual heights with a truncation allowance of 0.02, distinct from the universal choice above. The final column shows the reported score and approximate radius, rounded for display.

| n | Height | Positive zeros | Approximate score |
|---:|---:|---:|---:|
| 30 | 35 | 5 | 2.163569 ± 0.00285 |
| 36 | 42 | 7 | 1.220266 ± 0.000012 |
| 60 | 67 | 15 | 2.129121 ± 0.000054 |
| 120 | 130 | 43 | 0.644029 ± 0.000023 |
| 240 | 255 | 110 | 2.090571 ± 0.00849 |

Reproduce these using independent zero isolation, zero counts, the pole and gamma terms, the correction and explicit tail bounds. Compare to the arithmetic side with a separate tail estimate. A speed comparison must include certification and precision costs. The number of zeros used by the universal cutoff grows on the order of n log n.

## Independent review

To report an error or confirm a result, browse [public GitHub Issues](https://github.com/jiri-god/princ-prime-math-lab/issues) or [open a new issue](https://github.com/jiri-god/princ-prime-math-lab/issues/new). Posting requires a GitHub account. Omit personal information. Include the input or formula, your method and what you found.

Please report gaps or counterexamples with the exact formula or constant involved. Alternative derivations and windows with lower cost and the same guarantee are welcome. See the [review tasks](fejer-prompt.txt). For a different question about asymptotic prime-pair counts see [Korevaar, Prime pairs and Zeta’s zeros](https://arxiv.org/abs/0806.0934).
