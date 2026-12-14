# Prime squares and false signals

**How a prime square can create a strong natural boundary for a twin-prime score**

Princ Prime Math Lab · 14 December 2026

[One Hit at One Scale](abel.md) · [Arithmetic checker](data/squares-check.py.txt) · [Review prompt](squares-prompt.txt) · [Illustrated note](squares.html)

The numbers 157607 and 157609 differ by two. The first is divisible by 17, 73 and 127. The second is \(397^2\). The squared-kernel score sees the prime square as half a prime, and the polynomial that turns the score into a pair signal produces a contribution close to \(-1/8\).

This happens often enough to give a precise negative bias. There are also arbitrarily long stretches of coefficients as small as we like just before selected square terms. Those stretches force a **strong natural boundary** for the unfiltered power series, regardless of how many twin primes there are. Filtering higher powers from the two endpoints restores an equivalence between a strong natural boundary and infinitely many twins.

## If you’re 10

Imagine a game where a prime puts one light on the board and a prime square puts half a light. You want to find places with a full light on each side. At 157608, there is only half a light on the right, because \(397\times397=157609\). Try removing squares from the two spaces before counting pairs. No real pair disappears, and the half-light disappears.

## 1. What the score measures

We use the calibrated squared kernel \(H^2\) and its leakage bound from the companion note. A center \(n\) is a multiple of six with \(n\ge100002\). Let \(I_n\) equal 1 when both \(n-1\) and \(n+1\) are prime, and 0 otherwise. Put \(w(p^r)=1/r\) for primes \(p\) and integers \(r\ge1\), and \(w(m)=0\) elsewhere. The exact score \(S_H(n)\) satisfies
\[
 L_n=w(n-1)+w(n+1),\qquad S_H(n)=L_n+E_n,\qquad
 0\le E_n\le96n^{-3/2}.
\]
The two direct endpoint factors are calibrated to 1. The proof of the bound controls the remaining terms using \(0\le w\le1\), so it applies with or without the endpoint filter. Throughout, the calibration still removes the specified contributions of powers of 2 and 3 up to \(2n\). [Kernel definition and proof of the leakage bound](abel.md)

Set \(P(s)=s(s-1)/2\) and \(a_n^{\rm raw}=P(S_H(n))\). Extend these coefficients and the indicators by zero off the chosen grid. Since \(0\le L_n\le2\),
\[
 P(S_H(n))-P(L_n)=(L_n-\tfrac12)E_n+\tfrac12 E_n^2.
\]
In particular this difference is \(O(n^{-3/2})\) and absolutely summable. The **filtered** coefficient \(a_n\) additionally sets \(a_n^{\rm raw}\) to zero when either endpoint is a perfect power \(b^r\) with integers \(b,r\ge2\). Such an endpoint is composite. At every retained center, \(L_n\) is 0, 1 or 2 and \(P(L_n)=I_n\). Thus \(\sum_n|a_n-I_n|<\infty\).

## 2. How much bias the squares create

For every prime \(p\ge5\), \(p^2\equiv1\pmod6\). Its square sits at the right endpoint of \(n=p^2-1\). If the other endpoint \(p^2-2\) has weight zero, \(P(L_n)=P(1/2)=-1/8\). If \(p^2-2\) is prime, \(P(L_n)=P(3/2)=3/8\). The twin indicator is zero in both cases. The left endpoint \(p^2-2\) lies strictly between consecutive squares. All incidences involving prime powers with exponent at least three, including at the left endpoint, affect at most \(O(X^{1/3}\log X)\) centers through \(X\).

Among primes \(p\le Y\), the proportion with \(p^2-2\) prime tends to zero. To see it, fix any finite set of primes \(\ell\equiv1,7\pmod8\). For each \(\ell\), the condition that \(p^2-2\) be prime excludes the two nonzero roots of \(p^2\equiv2\pmod\ell\), apart from the finite exceptions \(p^2-2=\ell\). By the Chinese remainder theorem and the prime number theorem in fixed progressions, the upper limiting proportion is bounded by
\[
 \prod_\ell\left(1-\frac{2}{\ell-1}\right).
\]
The reciprocal primes in these two classes have a divergent sum by partial summation, so increasing the finite set drives this bound to zero. The modulus stays fixed while taking each limit in \(Y\). [Prime number theorem in arithmetic progressions](https://kskedlaya.org/ant/chap-primes-in-ap.html)

Together with the summable score error, this proves
\[
 B(X):=\sum_{n\le X}(a_n^{\rm raw}-I_n)
 \sim -\tfrac18\pi(\sqrt X)
 \sim -\frac{\sqrt X}{4\log X}.
\]
For a finite check through \(10^{14}\), there are 664,514 right prime-square endpoints on the chosen grid, and 74,887 of them have a prime left endpoint. The exact rational sum of \(P(L_n)-I_n\) is approximately \(-45{,}990.29\), while \(-1/8\) times the square count is \(-83{,}064.25\). At this size the positive corrections still shift the total substantially. The count checks the arithmetic part of the score. Run the checker with Python 3 for the small audit. The full count uses `--limit 100000000000000` and python-flint. [Arithmetic checker](data/squares-check.py.txt) · [Review prompt](squares-prompt.txt) · [Illustrated note](squares.html)

### In the Abel and Dirichlet series

Write \(A_{\rm raw}(t)=\sum_n a_n^{\rm raw}e^{-tn}\) and \(A_I(t)=\sum_n I_n e^{-tn}\), for \(t>0\). Partial summation gives \(A_{\rm raw}(t)-A_I(t)=\int_0^\infty B(u/t)e^{-u}\,du\). The part \(0<u<\sqrt t\) is negligible at the claimed scale by \(B(X)=O(\sqrt X)\). On the remaining part, \(\log(u/t)\ge\frac12\log(1/t)\), and a constant times \(\sqrt u\,e^{-u}\) dominates the rescaled integral. This gives
\[
 A_{\rm raw}(t)-A_I(t)\sim
 -\frac{\sqrt\pi}{8\sqrt t\log(1/t)}
 \qquad(t\downarrow0).
\]
Here \(\int_0^\infty\sqrt u\,e^{-u}\,du=\sqrt\pi/2\). For \(W(t)=A(t)-A(2t)\), the limit of \(\sqrt t\log(1/t)(W_{\rm raw}(t)-W_I(t))\) is \(-\sqrt\pi(1-1/\sqrt2)/8\), approximately \(-0.0648924642\). A strictly larger limsup for the rescaled **raw** difference would imply infinitely many twins. This condition can miss sufficiently sparse events. The filtered fixed-threshold criterion retains the single-event guarantee. [The filtered Abel criterion](abel.md)

For real \(s\downarrow1/2\), the Dirichlet series of the difference has the asymptotic
\[
 \sum_n (a_n^{\rm raw}-I_n)n^{-s}
 \sim -\tfrac18\log\frac1{2s-1}.
\]
The series converges absolutely for \(\Re s>1/2\). Indeed, the main term is \(-\tfrac18\sum_p(p^2-1)^{-s}\), up to a finite prefix. Replacing \(p^2-1\) by \(p^2\) gives a bounded correction near \(s=1/2\). The Euler product gives \(\sum_p p^{-2s}=\log\zeta(2s)+O(1)\). Higher powers and the score error give bounded corrections there. The left-prime terms are of smaller order by the preceding zero-relative-density estimate and partial summation. Even if there were only finitely many twins, their Dirichlet polynomial would leave this singularity intact. [Euler product for the Riemann zeta function](https://dlmf.nist.gov/25.2#iv)

## 3. Why the unfiltered series has a strong natural boundary

For an ordinary power series \(F(z)=\sum_n a_n z^n\) on the unit disk, a natural boundary means every point of the unit circle obstructs analytic continuation across it. A **strong** natural boundary means that on every nonempty open arc \((\alpha,\beta)\) we have
\[
 \sup_{0<r<1}\int_\alpha^\beta |F(re^{i\theta})|\,d\theta=\infty.
\]
Breuer and Simon give a sufficient condition for bounded coefficients. Find indices tending to infinity where the coefficients stay bounded away from zero in absolute value, and at which every fixed preceding offset tends to zero. [Breuer–Simon, Theorem 1.6](https://arxiv.org/pdf/1002.0823#page=5)

Here is how to manufacture the preceding stretch. Given \(B\ge1\), list the offsets
\[
 d\in\{2\}\cup\{6j,6j+2:1\le j\le B\}.
\]
For each \(d\), take two fresh primes \(\ell\equiv1\pmod{4d}\) with \(\ell>d\). Quadratic reciprocity gives a nonzero solution to \(r^2\equiv d\pmod\ell\). In fact every odd prime factor of \(d\) is a quadratic residue by reciprocity and \(\ell\equiv1\) modulo that factor. The factor 2 is a residue since \(\ell\equiv1\pmod8\). The Chinese remainder theorem combines all these root conditions with \(p\equiv5\pmod6\) in one reduced residue class. Dirichlet’s theorem supplies arbitrarily large prime \(p\) in that class. [Dirichlet’s theorem in fixed progressions](https://ocw.mit.edu/courses/18-785-number-theory-i-fall-2021/mit18_785f21_lec18.pdf)

At \(n=p^2-1\), the left endpoint has two distinct prime divisors, hence weight zero. The right endpoint is \(p^2\). At each of the preceding \(B\) grid centers \(n-6j\), both endpoints have at least two distinct prime divisors and thus both weights are zero. Two distinct prime divisors suffice here because the weight is supported on powers of a single prime. The factorization at \(p=397\) illustrates the pattern for \(B=4\).

| Center | Left endpoint \(n-1\) | Right endpoint \(n+1\) |
|---:|:---|:---|
| 157584 | \(37\cdot4259\) | \(5\cdot31517\) |
| 157590 | \(59\cdot2671\) | \(7\cdot47\cdot479\) |
| 157596 | \(5\cdot43\cdot733\) | \(11\cdot14327\) |
| 157602 | \(359\cdot439\) | \(173\cdot911\) |
| 157608 | \(17\cdot73\cdot127\) | \(397^2\) |

Take \(B\to\infty\) with \(p\to\infty\). The score error tends to zero. At each selected \(n=p^2-1\), \(a_n^{\rm raw}\to-1/8\). For each fixed \(j>0\), \(a_{n-j}^{\rm raw}\to0\), using the construction on the grid and the zero extension elsewhere. The twin indicators vanish on these same tested positions. The theorem therefore gives a strong natural boundary for both \(\sum_n a_n^{\rm raw}z^n\) and \(\sum_n(a_n^{\rm raw}-I_n)z^n\).

### The same obstruction for every fixed analytic pointwise rule

Let \(Q\) be real analytic on an open interval containing \([0,2]\), with \(Q(0)=0\) and \(Q(2)=1\). Form the unfiltered coefficients \(Q(S_H(n))\), dropping a finite prefix if needed to stay in the domain of \(Q\). There is an even \(k\ge2\) with \(Q(1/k)\ne0\). Otherwise the zeros at \(1/k\) would accumulate at 0 and force \(Q\) to vanish identically.

Repeat the preceding construction with \(n=p^k-1\) and roots of \(r^k\equiv d\pmod\ell\). Fresh primes with such roots can be produced directly. Let \(M\) contain all primes used so far as factors. For a sufficiently large integer \(v\), the second factor in
\[
 (dMv)^k-d=d\big(d^{\,k-1}M^k v^k-1\big)
\]
is greater than 1 and coprime to \(dM\). Any of its prime divisors is fresh and gives a nonzero root \(dMv\bmod\ell\). Include 2 and 3 among the primes in \(M\) so their moduli stay available for \(p\equiv5\pmod6\). Dirichlet then provides the prime bases. Because \(k\) is even, \(p^k-1\) is on the grid. The selected scores tend to \(1/k\), the preceding scores tend to 0, and the corresponding indicators vanish. Breuer–Simon therefore gives a strong natural boundary for the \(Q\) series and for its difference from the indicator series. This obstruction concerns a fixed analytic function of one score. It uses the accumulation of prime-power weights at zero. The sieve parity problem concerns distinguishing integers by the parity of their number of prime factors using divisibility data. The endpoint filter uses additional arithmetic information. [Boundary criterion](https://arxiv.org/pdf/1002.0823#page=5) · [The sieve parity problem](https://terrytao.wordpress.com/2007/06/05/open-question-the-parity-problem-in-sieve-theory/)

A fixed smooth rule also works when the score is exact. Define \(\eta(u)=e^{-1/u}\) for \(u>0\) and \(\eta(u)=0\) for \(u\le0\), and set
\[
 Q_{\mathrm{smooth}}(s)=\frac{\eta(s-1.6)}{\eta(s-1.6)+\eta(1.9-s)}.
\]
The denominator is positive everywhere. This function is \(C^\infty\), equals 0 on \(s\le1.6\), and equals 1 on \(s\ge1.9\). Its flat portions preclude analyticity on an interval containing both. On the specified grid a non-twin has \(S_H(n)\le1.5+96n^{-3/2}<1.6\), while a twin has \(S_H(n)\ge2\). Hence \(Q_{\mathrm{smooth}}(S_H(n))=I_n\).

An index-dependent analytic rule is
\[
 Q_n(s)=(s/2)^{\lceil c\log n\rceil},
 \qquad c>\frac{1}{2\log(4/3)},
\]
where \(\log\) is the natural logarithm. The example uses \(c=2\). To see why the score error preserves the needed estimates, put \(k=\lceil c\log n\rceil\) and \(\epsilon=48n^{-3/2}\), so \(S_H/2\le L_n/2+\epsilon\). For any fixed \(b>0\),
\[
 (b+\epsilon)^k\le b^k\exp(k\epsilon/b),\qquad k\epsilon=O_c(n^{-3/2}\log n).
\]
On twins \(1\le S_H/2\le1+\epsilon\), so the error from 1 is \(O_c(n^{-3/2}\log n)\). At ordinary non-twins \(L_n/2\le1/2\). Their error is \(O_c(n^{-c\log2})\), summable even over the full grid since \(c\log2>1\). If a non-twin has a higher prime-power endpoint, \(L_n/2\le3/4\). Through \(X\) there are \(O(\sqrt X)\) such centers: squares contribute \(O(\sqrt X)\) and larger exponents contribute \(O(X^{1/3}\log X)\). Their error on each dyadic block \([X,2X)\) sums to \(O_c(X^{1/2-c\log(4/3)})\). For \(c=2\), the two decay exponents are \(2\log2>1\) and \(2\log(4/3)\approx0.575>1/2\). The total error \(\sum_n|Q_n(S_H(n))-I_n|\) is therefore finite. The smooth threshold and the index-dependent rule both retain the conclusions below and both require the score \(S_H\).

## 4. After removing the endpoint powers

If there are finitely many twins, the filtered coefficients are absolutely summable and the power series is bounded and continuous on the closed disk. If there are infinitely many, take arbitrarily long factorial gaps of composite integers and the first twin center after each gap. These centers have \(a_n\to1\), and each fixed preceding offset has coefficient tending to zero. Thus the filtered series has a **strong** natural boundary exactly when there are infinitely many twins. An ordinary natural boundary alone offers a weaker test. For instance, the summable series \(\sum_{j\ge1}4^{-2j}z^{4^j}\) has a natural boundary by the Hadamard gap theorem and stays bounded on the closed disk. [Breuer–Simon, example (1.9) and Theorem 1.6](https://arxiv.org/pdf/1002.0823#page=4)

## 5. Relation to other results

The classical Dirichlet series of the primes, \(\sum_p p^{-s}\), has its own continuation and natural boundary on \(\Re s=0\). Here the prime zeta function occurs at \(2s\) and only its leading logarithm near \(2s=1\) is needed. The unit-circle result concerns ordinary powers \(z^n\). The strong boundary of the bare square indicator \(\sum_p z^{p^2}\) also follows from the classical gap result for finite-valued coefficients. The CRT step here produces gaps in the **signed score involving both endpoints**, even when other prime powers and twin contributions are present. [Fröberg, *On the prime zeta function*](https://link.springer.com/article/10.1007/BF01933420) · [Breuer–Simon, Theorem 5.1](https://arxiv.org/pdf/1002.0823#page=13)

Korevaar’s fixed-gap Dirichlet series uses the product \(\Lambda(m)\Lambda(m+2r)\). His boundary criteria concern asymptotics for prime pairs. The polynomial \(P(L_n)\) here can register a single prime square, with zero von Mangoldt weight at the other endpoint. This is the source of the separate boundary proved above. [Korevaar, *Prime pairs and Zeta’s zeros*, §2](https://arxiv.org/pdf/0806.0934#page=5)

All statements here use the arithmetic definition of the exact calibrated score and hold without the Riemann hypothesis. A spectral representation uses the complete complex zeros in the Guinand–Weil formula, with multiplicities and the prescribed terms. A finite list of ordinates is a different computational input. An independent lower bound forcing the filtered Abel criterion at unbounded scales would be needed to deduce infinitely many twin primes. [Guinand–Weil formula, Carneiro–Chandee–Milinovich, Lemma 5](https://arxiv.org/pdf/1309.1526#page=7) · [One Hit at One Scale](abel.md)
