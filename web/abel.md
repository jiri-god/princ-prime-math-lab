# One Hit at One Scale

**A dyadic Abel criterion for arbitrarily sparse events, with a twin-prime application**

Princ Prime Math Lab · Research note · Open for mathematical review · 14 December 2026
[Checker](data/abel-check.py.txt) · [Checked examples](data/abel-verified.json) · [Independent review questions](abel-prompt.txt)

One event suffices to light up one scale. With unit weights, a single event contributes at least \(\sqrt5-2=0.236067977\ldots\) at some dyadic scale. A crossing need not identify a hit inside the band. The one-way implication leads to a fixed-threshold test for infinite support even after an absolutely summable error is added to the coefficients. For twin primes it also works at the fifth-root phase \(4\pi/5\). **The test gives an equivalence. We do not prove that the required crossings occur infinitely often for twin primes.**

## If you’re 10

Imagine lamps along an endless road. Some are a mile apart, others a million miles apart. You take a picture with a bright band in the middle, then double the distance to that band for the next picture. The bright parts overlap just enough that every lamp shines clearly in at least one picture.

If there are only a few lamps, eventually all of them are far behind the bright band and the pictures go dark. If the lamps never stop, there will always be another bright picture. You might have to wait a very long time between two of them. With a perfect camera, one bright picture tells you there is a lamp somewhere. It cannot tell you the road has infinitely many lamps.

## 1. The lemma

Let \(I_n\in\{0,1\}\) for \(n=1,2,\ldots\). Let \(a_n=I_n+r_n\) with real errors satisfying \(\sum_n|r_n|<\infty\). Choose fixed real weights \(b_n\) with \(|b_n|\le1\) and \(b_n\ge\beta>0\) whenever \(I_n=1\). Signs away from the events are unrestricted. Write
\[
 A_b(t)=\sum_{n\ge1}a_n b_n e^{-tn},\qquad
 \psi(x)=e^{-x}-e^{-2x},\qquad
 W_b(j)=A_b(2^{-j})-A_b(2^{1-j}),\quad j=0,1,\ldots .
\]
The two sums defining each difference converge absolutely. Equivalently \(W_b(j)=\sum_n a_n b_n\psi(n/2^j)\). For \(b_n=\cos(n\theta)\) this is the real part of a radial difference of the power series \(\sum a_n z^n\) at radii \(e^{-t},e^{-2t}\) and argument \(\theta\).

**Lemma.** Put \(p_*=\sqrt5-2\). For every fixed \(0<h<\beta p_*\), the following three statements are equivalent.

1. Infinitely many indices have \(I_n=1\).
2. \(A_b(t)\to+\infty\) as \(t\downarrow0\).
3. \(W_b(j)>h\) for infinitely many integers \(j\).

For finite event support, \(A_b(t)\to\sum_n a_nb_n\) and \(W_b(j)\to0\). For infinite support, \(\limsup_{j\to\infty}W_b(j)\ge\beta p_*\). There is no positive lower density assumption.

**Proof.** The error contribution to \(A_b\) converges to \(\sum_n r_nb_n\) by dominated convergence. Its contribution to \(W_b\) tends to zero since \(0\le\psi\le1/4\) and each fixed-index weight tends to zero. The event part of \(A_b\) increases monotonically to the sum of its nonnegative weights. In the finite case the limit is finite and the difference vanishes.

In the infinite case, let \(\varphi=(1+\sqrt5)/2\) and \(c_*=\log\varphi\). Each sufficiently large \(n\) admits an integer \(j\ge0\) with \(c_*\le n/2^j\le2c_*\). These intervals cover the positive tail without gaps. By Section 2, \(\psi\ge p_*\) throughout this band. One hit contributes at least \(\beta p_*\), and all other event terms are nonnegative. The selected scales are unbounded as the indices grow. The vanishing error gives the asserted limsup and all strictly lower thresholds. ∎

The error assumption matters. For example, take \(I_n=0,\ b_n=1,\ r_n=1/n\). The coefficients tend to zero, but \(W_b(j)=\log(1+e^{-2^{-j}})\to\log 2\). Pointwise decay alone does not protect the test. The proof only needs a vanishing weighted error in the differences for the equivalence of 1 and 3. Absolute summability provides this uniformly over the allowed weights.

## 2. Why the golden ratio appears

The function \(\psi\) increases up to \(\log 2\) and then decreases. The smallest value on \([c,2c]\) is the lesser endpoint value. Set \(y=e^{-c}\) for \(c>0\). Equality at the endpoints gives
\[
 y(1-y)=y^2(1-y^2)\quad\Longleftrightarrow\quad y(1+y)=1.
\]
Thus \(y=1/\varphi\) and \(c=c_*\). Here \(c_*<\log2<2c_*\), and both endpoints have value \(p_*\). For \(c<c_*\) the left endpoint is worse. For \(c>c_*\) the right endpoint is worse. This proves unique optimality **for the single-event guarantee on dyadic bands with this kernel**.

The same constant is sharp if we inspect every dyadic scale. An event at \(n\) close to \(c_*2^m\) has its two best samples near \(c_*,2c_*\), since the neighboring samples are already on opposite sides of the maximum. Rounding \(n\) to an integer, even to a specified fixed residue class, costs \(O(2^{-m})\) in those two arguments.

**Sharpness example for abstract supports.** Let \(m_k=20+k^2\), \(k\ge1\), and choose \(n_k\) nearest to \(c_*2^{m_k}\) among integers congruent to 12 modulo 30. Put marks only at \(n_k\), with no error. At scale \(j\) choose a nearest \(m_k\). The total contribution from smaller indices \(i<k\) is \(O(2^{m_{k-1}-j})=o(1)\), by \(\psi(x)\le x\), the geometric bound on \(\sum_{i<k}2^{m_i}\) and \(j\ge(m_{k-1}+m_k)/2\). The larger indices contribute \(o(1)\) since \(n_i\ge c_*2^{m_i}/2\), \(m_{k+1}-j\to\infty\), and \(\sum_{\ell\ge0}e^{-A2^\ell}\le e^{-A}/(1-e^{-A})\). The remaining term has upper limit \(p_*\), attained in the limit along \(j=m_k\). Midway between successive scales even this term tends to zero. Thus the limsup is \(p_*\) and the liminf is zero. This also proves sharpness after multiplication by a constant weight \(\beta\).

These are synthetic marks. The example makes no claim that actual twins have this spacing or that these are the best thresholds for actual primes.

**Why the constant changes when the grid changes.** Keep the same \(\psi(x)\), but sample \(\psi(n/q^j)\) with a fixed real \(q>1\). These samples still subtract Abel values at arguments \(t\) and \(2t\), even when the scales use \(q=3\). On \([c,qc]\) the endpoints balance when
\[
  (y-y^q)(1-y-y^q)=0,\qquad y=e^{-c}\in(0,1).
\]
Thus \(y+y^q=1\), with a unique root in the open unit interval by strict increase. The two endpoints must straddle the strict maximum of \(\psi\), so the same endpoint argument proves optimality. For tripling, \(c\approx0.38224509\) and the minimum drops to \(0.21675657\). The golden ratio comes from doubling the scale. No property of primes is used in this calculation. [Compare the two grids](twin-primes.html#windows).

## 3. A phase with no cancellation at twin centers

Use the original center index \(n\), with \(6\mid n,\ n\ge100002\). Let \(I_n=1\) exactly when \(n-1,n+1\) are both prime. Elsewhere set \(I_n=0\). Omitting the finite prefix cannot affect infinitude. Every twin pair larger than \(3,5\) has a center divisible by six, by parity and reduction modulo three.

For any counted pair, \(n\equiv0,\pm2\pmod5\), since otherwise an endpoint greater than 5 would be divisible by 5. This gives
\[
 b_n=\cos(4\pi n/5)=
 \begin{cases}
 1 & n\equiv0\pmod5,\\
 (\sqrt5-1)/4 & n\equiv\pm2\pmod5,\\
 -(\sqrt5+1)/4 & n\equiv\pm1\pmod5 .
 \end{cases}
\]
Only the first two lines occur on events. The negative third line can occur on proxy errors and is covered by absolute values. With any \(\ell^1\) perturbation of these indicators, either row in the table gives a separate criterion.

| Angle | Guaranteed limsup if there are infinitely many twins | Strict threshold, infinitely often |
|---|---:|---:|
| \(0\) | \(\sqrt5-2=0.236067977\ldots\) | \(W_0(j)>0.235\) |
| \(4\pi/5\) | \((7-3\sqrt5)/4=0.072949016\ldots\) | \(W_{4\pi/5}(j)>0.072\) |

All marks of the example in Section 2 lie in the lower positive phase class. This explains the second constant without assuming an independent random distribution of centers. The two tests need no joint statistical interpretation.

## 4. A separate application to the calibrated squared kernel

The lemma is independent of zeta and of any prime-detection formula. The application below uses an **arithmetic leakage estimate derived here**, stated explicitly in (H) with its derivation in the appendix. It has not been independently peer reviewed. The [Fejér note](fejer.html) uses a different window. Its published threshold and finite sample checks are not inputs here.

Keep only \(n\ge100002\) with \(6\mid n\) for which **neither** endpoint is a perfect power \(b^e\), \(b,e\ge2\) integers. This exclusion cannot remove a twin. Define both \(a_n,I_n\) to be zero off the retained indices. For a retained center let \(L_n\) count its prime endpoints. Use natural logarithms and put
\[
 x=\sqrt{n^2-1},\quad \delta=\operatorname{atanh}(1/n),\quad
 \alpha=\pi/3,\quad d=\alpha\sin(\alpha)/2,\quad
 c_n=\frac{\log\log(n+1)-\log\log(n-1)}{2\delta}.
\]
Define
\[
 H(u)=\frac{\cos\alpha-\cos(\alpha u)}{d(u^2-1)},\quad H(\pm1)=1,\qquad
 g_n(v)=H(v/\delta)^2 e^{-v^2/4+(1/2-c_n)(v+\delta)}.
\]
For \(m\ge2\), set \(v_-=\log(m/x)\) and \(v_+=-\log(mx)\). The minus sign in the reflected argument matters because of the tilt. Write
\[
 W_\pm(m)=\frac{\log m}{\log(n-1)}\sqrt{\frac{n-1}{m}}\,
                \frac{g_n(v_\pm)}{g_n(-\delta)} .
\]
Use \(w_n(m)=1/e\) if \(m=p^e\) for a prime \(p\) and integer \(e\ge1\), unless \(p\in\{2,3\}\) and \(m\le2n\). In those exceptional cases and at every other integer outside the prime powers set \(w_n(m)=0\). Define
\[
 S_H(n)=\sum_{m\ge2} w_n(m)[W_-(m)+W_+(m)],\quad
 P(s)=s(s-1)/2,\quad a_n=P(S_H(n)).
\]
The direct terms at both targets have weight 1 by the definition of \(c_n\). The mask makes the endpoint contributions binary. See the companion note [Prime squares and false signals](squares.md) for what can go wrong without this distinction. The arithmetic estimate is
\[
 \tag{H}
 0\le S_H(n)-L_n\le e_n
 =95n^{-3/2}+1{,}200{,}000n^{-3}+n^{-4}\le96n^{-3/2}.
\]
Since \(P(L_n)=I_n\), writing \(E_n=S_H(n)-L_n\) gives
\[
 a_n-I_n=(L_n-1/2)E_n+E_n^2/2,\qquad
 -e_n/2\le a_n-I_n\le2e_n .
\]
This is the only bridge needed for the lemma. A fixed per-center numerical tolerance independent of \(n\) would not by itself give an \(\ell^1\) bound.

A useful quantitative consequence at \(t=2^{-j}\) is
\[
 \left|W_b(j)-\sum_n I_nb_n\psi(tn)\right|
 \le 32\int_0^\infty x^{-3/2}\psi(tx)\,dx
 =64\sqrt\pi(\sqrt2-1)\sqrt t<47\sqrt t .
\]
Indeed \(x^{-3/2}\psi(tx)=t x^{-1/2}\int_1^2 e^{-utx}\,du\) is decreasing. Majorize the sum on the grid of step 6 by one sixth of the integral and use the Gaussian integral. This rate uses (H). General summable errors need not have this rate.

## 5. What can a finite computation certify?

Let \(M\ge100002\) be a multiple of six, \(w_n=b_n\psi(tn)\), and let \(|\widehat S_n-S_H(n)|\le\eta_n\) on the retained indices through \(M\). Denote by \(B_M\) the computed value of \(\sum_{n\le M} w_nP(\widehat S_n)\). Include any error of summation and numerical weights in \(\epsilon_{\rm eval}\). Define
\[
 \Delta_M=\epsilon_{\rm eval}+
 \sum_{n\le M}|w_n|\left[(3/2+e_n)\eta_n+\eta_n^2/2\right],
 \qquad R_M=2\sum_{n\le M}|w_n|e_n .
\]
Both finite error sums use the mask. The formula for \(\Delta_M\) follows by expanding the quadratic. Since \(0\le\psi(tn)\le e^{-tn}\), put
\[
 G_M=\frac{e^{-t(M+6)}}{1-e^{-6t}},\qquad Q_M=192(M+6)^{-3/2}G_M .
\]
The **infinite weighted indicator sum** \(U=\sum_n I_nw_n\) and the **infinite proxy difference** \(W_b(j)\) satisfy the following distinct bounds.
\[
 B_M-\Delta_M-R_M\le U\le B_M+\Delta_M+R_M+G_M ,
\]
\[
 B_M-\Delta_M-Q_M\le W_b(j)\le B_M+\Delta_M+G_M+Q_M .
\]
The indicator tail is nonnegative, so a lower witness for \(U\) pays no geometric tail. For the proxy the omitted signed errors must still be paid. A bound on the indicator sum does not automatically certify an identical bound on the proxy.

**Finite limitation.** For unit weights, any fixed prefix of abstract indicators admits both a continuation of finite support and one of infinite sparse support. For finitely many fixed \(t>0\), these can agree arbitrarily far beyond the prefix so their Abel observations differ by less than any specified positive tolerance, by the geometric tail bound. This statement concerns abstract data. It does not turn artificial continuations into prime lists. A fixed finite list itself has vanishing dyadic differences as \(j\to\infty\).

## 6. Reproduction

Download the [checker](data/abel-check.py.txt), save it as abel-check.py and run it with Python 3.9 or later.

    python3 abel-check.py
    python3 abel-check.py --arb

The first command needs only the standard library. The second additionally uses an existing python-flint for 128-bit Arb enclosures. No zero archive is read. The default floating-point observations are illustrations. The optional interval pass checks the numerical constants in the appendix and handles rounding for the specified examples, subject to the analytic tail estimates.

The sieve keeps 83,167 centers through 600,000 and counts 4,107 twin centers. The following **indicator sums** stop at 600,000. The last column bounds the omitted indicator mass.

| \(j\) | Angle 0 | Angle \(4\pi/5\) | \(G_M\) rounded up |
|---:|---:|---:|---:|
| 14 | 0.351392291 | 0.183918554 | \(3.41\cdot10^{-13}\) |
| 15 | 14.356097696 | 7.618890854 | \(6.10\cdot10^{-5}\) |
| 16 | 116.742990251 | 62.223205965 | 1.155 |

**A crossing cannot locate an event in the band.** For \(j=14\) the guaranteed band in the original indices is approximately \([7884.17,15768.35]\). Every counted center lies above 100,000. The kernel has positive tails, so many small contributions outside the band add up. In fact (H) and \(\psi\le1/4\) give the whole-series error
\[
 |W_b(14)-U|\le48\sum_{\substack{n\ge100002\\6\mid n}}n^{-3/2}
 \le16/\sqrt{99996}<0.05060.
\]
Using just the positive indicator sums through 600,000, the interval calculation therefore gives **full** proxy differences above 0.3007 and 0.1333 respectively. Both exceed their thresholds with no retained index in the band. This check is conditional on (H).

Separately, on the 67 retained centers through 100,398, the checker computes \(S_H\) from prime powers with \(|m-n|\le2000\) including the reflected term. Both phases at \(j=16\) use the same centers. The omitted arithmetic mass per center is at most \(80/2000^3+1{,}200{,}000/n^3+1/n^4\) by the appendix. The polynomial derivative has magnitude below 2 on these enclosures. After the arithmetic tail and proxy budgets, Arb gives lower bounds \(U>0.50869\) and \(U>0.15717\), respectively. These witnesses use known arithmetic weights. They certify one scale. Recurrence remains a separate question.

The synthetic examples use the first fourteen marks of Section 2. At \(j=189\) the larger of the two neighboring responses is about 0.236068006. Its distance from the sharp limit tests the scaling logic without making a claim about actual primes.

## 7. What remains to prove

An independent lower bound forcing threshold crossings at unbounded scales is missing. In the arithmetic computation, the prime powers already carry the endpoint information. A spectral route would require the actual explicit formula, all required complex zeros with multiplicities, pole and gamma terms, and the prescribed correction. Squaring a spectral sum and exchanging infinite summations requires its own convergence argument. This note evaluates no spectral sums, assumes no Riemann hypothesis, and asserts no speedup or proof of the twin prime conjecture.

## 8. A Tauberian lemma for two continuous differences

[Reading view](twin-primes.html#tauber) · [Exact two-limit checker](data/tauber-check.py.txt)

Use **unit event weights** here. Take \(I_n\in\{0,1\}\) for \(n\ge1\) and real \(a_n\) with \(\sum_n|a_n-I_n|<\infty\). For \(t>0\) and \(q>1\), put
\[
 A(t)=\sum_{n\ge1}a_ne^{-tn},\qquad
 D_q(t)=A(t)-A(qt),\qquad \psi_q(x)=e^{-x}-e^{-qx}.
\]
All limits below are through **all positive real** \(t\downarrow0\). The coefficients are bounded, so the two series defining the difference converge absolutely at each such \(t\).

**Lemma.** If \(D_q(t)\) has a finite limit \(L_q\), then \(L_q\) is a nonnegative integer. It is zero precisely in the case of finitely many events. For \(q,r>1\) with \(\log q/\log r\) irrational, both differences have finite limits if and only if there are finitely many events.

In particular, for the twin indicators or the filtered coefficients of Section 4, infinitely many twins are equivalent to at least one of \(D_2,D_3\) failing to have a finite limit. Divergence to infinity or persistent oscillation would each suffice. This argument does not establish either behavior for actual twin centers. The integer assertion uses the counting measure of events. We do not apply it to the phase weights in Section 3.

### Proof

**1. Pass to the marked positions.** Dominated convergence removes the absolutely summable errors from every limit of differences. The finite case gives zero immediately. Suppose infinitely many \(I_n\) equal 1 and a finite \(L_q\) exists. In the rest of the proof take \(a_n=I_n\). The kernel \(\psi_q\) is positive on \((0,\infty)\) and has a positive minimum on \([1,q]\). Boundedness of \(D_q(1/X)\) for large \(X\) therefore bounds the number of marks in \([X,qX]\) by a constant independent of \(X\). Enlarge that constant to cover all \(X>0\).

**2. Magnify around marked positions.** Choose \(X_j\to\infty\) from the marked indices and consider the counting measures
\[
 \mu_j=\sum_n I_n\,\delta_{n/X_j}\quad\text{on }(0,\infty),
\]
where \(\delta_y\) is a unit mass at \(y\). Each half-open band \([q^k,q^{k+1})\), \(k\in\mathbb Z\), has uniformly bounded count. By successive selections and a diagonal subsequence, stabilize the count in each band and let its ordered positions converge in the **closed** band. Keep every limiting point, counting collisions at a shared endpoint with multiplicity. A compact subset of \((0,\infty)\) meets only finitely many closed bands, so this gives a locally finite counting measure \(\mu\) and convergence against continuous functions of compact support. The point 1 in every \(\mu_j\) survives. In particular \(\mu(\{1\})\ge1\).

**3. Use the full continuous limit.** For every fixed \(t>0\),
\[
 \int\psi_q(tx)\,d\mu(x)=\lim_j D_q(t/X_j)=L_q.
\]
To justify the first equality, cut off continuously on compact intervals. At zero use \(\psi_q(tx)\le(q-1)tx\) and sum over shrinking geometric bands. The integral below \(\epsilon\) is \(O_{q,t}(\epsilon)\). At infinity use \(\psi_q(tx)\le e^{-tx}\), giving a bound proportional to \(\sum_{k\ge0}e^{-tRq^k}\to0\) above \(R\to\infty\). These estimates are uniform over the chosen subsequence and hold for \(\mu\) as well, since any interval of ratio \(q\) meets at most three of the closed bands. The second equality uses convergence for arbitrary positive arguments tending to zero. A sampled limit alone need not give this identity for every \(t\).

**4. Recover dilation invariance.** Let \(S_q\mu\) denote the image of \(\mu\) under \(x\mapsto qx\). Differentiate the constant integral in step 3. On compact \(t\)-intervals in \((0,\infty)\), a constant times \(xe^{-t_0x}\), with \(t_0>0\) the lower endpoint, dominates the absolute derivative and is integrable by the same geometric estimates. Therefore
\[
 \int xe^{-tx}\,d\mu(x)=\int xe^{-tx}\,d(S_q\mu)(x)\quad(t>0).
\]
Weight both measures by \(xe^{-x}\) to make them finite, then push them to \([0,1]\) by \(x\mapsto e^{-x}\). Substituting \(t=1,2,\ldots\) gives equality of every polynomial moment including the zeroth. Polynomial approximation of continuous functions on \([0,1]\) implies equality of the finite measures. The map is one-to-one with continuous inverse on its image, and the weight is strictly positive. Hence \(\mu=S_q\mu\).

**5. Count one period.** Split \((0,\infty)\) into \(q^k[1,q)\), use invariance, and sum nonnegative terms. The inner sum telescopes.
\[
 L_q=\int_{[1,q)}\sum_{k\in\mathbb Z}
 \big(e^{-txq^k}-e^{-txq^{k+1}}\big)\,d\mu(x)
 =\mu([1,q)).
\]
This is a finite integer at least 1.

If \(D_r\) also has a finite limit, steps 3–5 work on the **same** subsequence and measure. The band bounds already obtained for \(q\) suffice for any fixed \(r\), by a finite covering. Counting complete periods on the log axis and a remainder smaller than one period gives
\[
 \lim_{T\to\infty}\frac{\mu([1,e^T))}{T}=\frac{L_q}{\log q}=\frac{L_r}{\log r}.
\]
Two positive integers would make \(\log q/\log r\) rational. This contradiction proves the lemma. For 2 and 3, irrationality follows from unique prime factorization. ∎

### What the ×3 switch changes

The graph in Section 2 keeps \(\psi_2\) fixed. For a sampling ratio \(b\) it compares responses at \(t=b^{-j}\) and \(bt\). With ×3 the samples of the total would be \(D_2(3^{-j})\). By contrast, forming \(D_3(t)\) uses \(\psi_3\) and changes the second argument of \(A\) to \(3t\).

For a concrete example mark \(n=2^k\) for \(k\ge0\), with no errors. Then \(D_2(t)=e^{-t}\) by telescoping. Both \(D_2(2^{-j})\) and \(D_2(3^{-j})\) tend to 1. For the other difference and any fixed \(u>0\),
\[
 \lim_{j\to\infty}D_3(u2^{-j})
 =\sum_{m\in\mathbb Z}(e^{-u2^m}-e^{-3u2^m}).
\]
Indeed the sum starts at \(m=-j\) before passage to the limit. The terms are nonnegative and both tails converge. The intervals below enclose the **infinite** sums.

| \(u\) | Lower bound | Upper bound |
|---:|---:|---:|
| 1 | 1.58495974357986954 | 1.58495974357986955 |
| 3/2 | 1.58496551963961659 | 1.58496551963961660 |

The intervals are disjoint, so \(D_3\) has no finite limit in this example. The example uses powers of two as marks and makes no assumption on twin primes.

**Check the bounds.** Save the [standalone checker](data/tauber-check.py.txt) as tauber-check.py and run **python3 tauber-check.py** with Python 3.8 or later. It sums \(m=-65,\ldots,7\). The left tail is bounded by \(2u\,2^{-65}\). On the right, the first exponential is at most \(e^{-256}<2^{-256}\) for these \(u\), so the remaining tail is below \(1/(2^{256}-1)\) by a geometric comparison. Starting at \(x=u2^{-65}\) with \(1-x\le e^{-x}\le1-x+x^2/2\), the checker squares the enclosing interval to advance one step. It uses exact rational or integer operations with outward rounding on a grid of step \(2^{-256}\). The code verifies the numerical example only.

**Related work.** [N. H. Bingham and A. Inoue, *Tauberian and Mercerian theorems for systems of kernels*, equation (1.5) and the discussion immediately following it](https://home.hiroshima-u.ac.jp/inoue100/systems.pdf#page=2) explain how two logarithmically incommensurable dilations remove shared nonzero frequencies in a system of kernels. With the convention \(\int_0^\infty x^{s-1}\psi_q(x)\,dx\), our transform is \(\Gamma(s)(1-q^{-s})\) for \(\Re s>0\), extending to \(\Re s>-1\) with value \(\log q\) at zero. The same issue appears at the nonzero imaginary zeros of the second factor. The counting-measure argument above is self-contained and makes no priority claim.

## Related work and review

The twin prime conjecture was one of Edmund Landau’s four prime problems in 1912. For the historical context see [János Pintz, *Landau’s problems on primes*](https://archive.numdam.org/articles/10.5802/jtnb.676/).

Fernando Gama, Alejandro Ribeiro and Joan Bruna use \(T^{2^{j-1}}-T^{2^j}\) in [*Diffusion Scattering Transforms on Graphs*, equation (6), p. 5](https://arxiv.org/pdf/1806.08829#page=5). On a scalar eigenvalue, writing the first power as \(y=e^{-x}\) gives the same profile \(y-y^2\). Their context is diffusion on graphs. Here we use a positive window to test recurrence of sparse marks.

Jacob Korevaar's [*Prime pairs and Zeta's zeros*](https://arxiv.org/abs/0806.0934) studies Tauberian equivalences for the stronger Hardy–Littlewood conjecture about the asymptotic count of prime pairs. The criterion above concerns only infinitude. We make no priority claim.

[Questions for independent review](abel-prompt.txt) · [Public GitHub Issues](https://github.com/jiri-god/princ-prime-math-lab/issues). Posting requires a GitHub account. Please omit personal information.

## Appendix. Audit trail for the arithmetic estimate (H)

This appendix records the argument behind the estimate so the application can be checked without private files. The general lemma and its optimal single-event band do not depend on these inequalities.

All summands are nonnegative. At \(m=n\) the weight is zero. At \(m=n\pm1\), \(v_-=\pm\delta\). For general \(m\), the direct weight factors as
\[
 W_-(m)=H(v_-/\delta)^2 e^{(\delta^2-v_-^2)/4}
 \frac{\log m}{\log(n-1)}\exp[-c_n(\log m-\log(n-1))].
\]
The last two factors after the Gaussian have product at most 1 outside the open target interval, with equality at the endpoints. This follows by extending the secant of \(z\mapsto\log z\) through \(z=\log(n-1),\log(n+1)\) beyond both ends. The reflected terms at the endpoints are still counted in the error.

**Nearby direct terms.** Write \(k=m-n\), \(v=v_-\), \(u=v/\delta\). After removing powers of 2 and 3 up to \(2n\), only \(k\equiv\pm1\pmod6\) can contribute in this range. For \(5\le|k|\le\sqrt n\), expanding \(v=\log(1+k/n)-\tfrac12\log(1-1/n^2)\) and using \(1\le n\delta\le(1-1/n^2)^{-1}\) yields
\[
 |u-k|\le\frac{k^2}{2n(1-n^{-1/2})}+
 \frac{1}{2n(1-n^{-2})}+\frac{|k|}{n^2}\le\frac{k^2}{n}.
\]
Thus \(|u|\ge0.99|k|\), \(u^2-1\ge0.94k^2\). Since \(\cos(\alpha k)=\cos\alpha\), the numerator of \(H\) is at most \(\alpha k^2/n\) in absolute value. Each direct term is at most
\((\alpha/(0.94d))^2 e^{\delta^2/4}/n^2<7/n^2\). The sum is below \(14n^{-3/2}\).

**Remaining direct terms.** Here \(|u|\ge2\) by monotonicity in \(m\) and the preceding estimate at \(|k|=\sqrt n\). Hence \(H(u)^2\le(2/d)^2/u^4\). Using
\[
 (m-x)/u=x\delta e^{v/2}\,\mathrm{sinhc}(v/2),\qquad
 \mathrm{sinhc}(z)=\sinh(z)/z\le e^{z^2/6}
\]
with the continuous value at zero gives
\[
 W_-(m)\le20\,e^{2v-v^2/12}/(m-x)^4 .
\]
Indeed \((2k+1)!\ge6^k k!\) for nonnegative integers \(k\), and \((2/d)^2e^{\delta^2/4}(x\delta)^4<20\). For \(n/2\le m\le2n\) we have \(|m-x|\ge |k|(1-n^{-3/2})\) and \(e^{2v}\le4/(1-n^{-2})\). Thus the bound simplifies to \(120/k^4\). The sum over \(|k|>\sqrt n\) in this middle range is at most \(80/(\sqrt n-1)^3<81n^{-3/2}\). For a cutoff \(R=2000>\sqrt n\) in our short numerical prefix, replace this middle-range sum by \(80/R^3\).

For \(m<n/2\), use \(x-m>0.49n\) and \(2v-v^2/12\le0\). For \(m>2n\), use \(m-x>m-n\) and \(2v-v^2/12\le12\). The two sums together are bounded by \((10/0.49^4+20e^{12}/3)n^{-3}<1{,}200{,}000n^{-3}\).

**Reflected terms.** Since \(0<c_n<1/2\) and \(v_++\delta<0\), the tilt contributes at most 1. Also \(|v_+|=\log(mx)>1\), \(v_+^2\ge\log^2 x+\log^2 m\), and \((2/d)^2\delta^4e^{\delta^2/4}<20n^{-4}\). Finally
\[
 \sum_{m\ge2}(\log m)m^{-1/2}e^{-\log^2(m)/4}<600,
\]
by comparison with \(e^{25/4}m^{-2}\) using \(\log m\le m\). The entire reflected sum is below \(12000n^{-4}\sqrt n\,e^{-\log^2(x)/4}<n^{-4}\). The last inequality follows from \(x\ge n/2\) and monotone decrease of \(\sqrt n\,e^{-\log^2(n/2)/4}\) for \(n\ge10^5\). Adding the three regions proves (H) on the stated range.
