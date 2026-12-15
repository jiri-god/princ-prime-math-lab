# Prime tests from zeta zeros

Princ Prime Math Lab · December 15, 2026 · Technical draft for independent review. This work has not been peer reviewed. Jiří Princ initiated it. OpenAI Codex contributed to exploration, derivations, proof attempts, code, verification, literature searches and drafting. Independent human verification is pending.

[Examples](https://math.princ.biz/prime-tests.html) · [Full preprint and proofs (PDF)](https://math.princ.biz/prime-tests-proof.pdf) · [Arb certificate (ZIP)](https://math.princ.biz/H308-Arb-certificate.zip) · [Review prompt](https://math.princ.biz/prime-tests-prompt.txt)

## Two proposed criteria

Use all nontrivial zeros $\rho=\beta+i\gamma$ of the Riemann zeta function with multiplicity and $0<\gamma<bx$. Let $L=\log x$ (natural logarithm), $\eta=1/2-\beta$ and $z=\gamma+i\eta$. For a profile $P$ supported on $[-b,b]$ let $P'_{\mathrm{reg}}$ be its usual derivative except at $0,\pm b$, where we use zero. Write

$$
T_P(x)=\frac{P(0)}{L}-\frac{2}{\sqrt x L}\Re\sum_{0<\gamma<bx}
\left(P(\gamma/x)+\frac{i\eta}{x}P'_{\mathrm{reg}}(\gamma/x)\right)\cos(Lz).
$$

Both profiles below are zero outside the stated interval. The complex cosine and derivative term retain the effect of zeros away from the critical line. No global Riemann hypothesis is assumed.

**Theorem A.** For every positive multiple $n$ of six, take $x=n$, $b=\pi/3$ and $P(t)=4\sqrt3\sin(b-|t|)$ for $|t|\le b$. The number of primes among $n-1,n+1$ equals

$$
\mathbf1_{T_P(n)>23/25}+\mathbf1_{T_P(n)>9/5}.
$$

One prime leaves the side unspecified. At 24 the score is about 1.759676607, so the count is one. Indeed 23 is prime and 25 is a square. The pair (3, 5) at center 4 is outside this rule. The [earlier Fejér test](https://math.princ.biz/fejer.html) uses a different score with threshold 1.75 for centers from 30.

**Theorem B.** For every odd $m\ge3$, take $x=m$, $b=\pi$, $P(t)=2(1-|t|/\pi)$ on $|t|\le\pi$. Then $m$ is prime exactly when

$$
T_P(m)=\frac2{\log m}-\frac4{\sqrt m\log m}\Re\sum_{0<\gamma<\pi m}
(1-z/(\pi m))\cos(z\log m)>3/4.
$$

At 9 the score is about 0.720317681, consistent with $9=3^2$.

## Checking the finite ranges

The SHA-256 digest of the ZIP is `aa23792660991c6c3ec28d437dc9420c487477c143a8990544918c2a33953fc7`. Review the code, extract the archive and run `python3 -B verify.py` from the extracted directory with Python 3.10+ and python-flint. The expected last line is `PASS 2177 scores, 3843 threshold comparisons` and the exit status must be zero.

The verifier uses the argument principle, endpoint signs, 10,694 disjoint zero brackets, interval arithmetic, a sieve and trial division. It checks all 1,666 centers through 9,996 and 511 odd inputs through 1,023. The closest inputs to the thresholds 23/25, 9/5 and 3/4 are 9,792, 24 and 9 respectively. A numerical interval touching a threshold is inconclusive.

## Analytic ranges and scope

The PDF supplies the separate arguments for eligible inputs from 10,000 in A and 1,024 in B. They use Gaussian smoothing in the explicit formula, a bound for the return to finite sums and estimates for prime powers near the target. For the first kernel the interpolation is classical, see [Al-Hammali and Faridani, Theorem 3 and §3.2](https://doi.org/10.1007/s43670-022-00041-7). See also [Balanzario, Cárdenas Romero and Chacón Serna](https://arxiv.org/abs/2311.04347), [Guillera](https://arxiv.org/abs/1705.06367v2), [Carneiro, Chandee and Milinovich](https://arxiv.org/abs/1309.1526) and [Hasanalizade, Shen and Wong](https://arxiv.org/abs/2107.06506).

The thresholds followed numerical exploration. A finite certificate cannot replace the analytic arguments beyond its range. These pointwise criteria settle neither RH nor infinitude of twin primes. The number of zeros grows on the order of $x\log x$, and their certification has a cost. No speed claim is made.
