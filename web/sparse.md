# A fixed wheel and a short linear range of zeta zeros

**Research note · Not peer reviewed.** For every fixed \(\alpha>0\), the following construction decides primality for all sufficiently large integers m using the complete complex nontrivial zeros with \(|\Im\rho|\le\alpha m\), counted with multiplicity, plus elementary operations and a fixed wheel. It uses no hypothesis on the real parts of the zeros. All estimates are asymptotic. The argument supplies neither an effective implementation threshold nor a complexity advantage.

## 1. Sampling only the allowable classes

Fix an integer \(W\ge 2\) and a positive \(\delta\) so that
\[
 \omega=\pi\varphi(W)/W+\delta<\alpha .
\]
This is possible by taking W to be the product of the primes up to a sufficiently large **fixed** bound. Indeed \(\prod_{p\le B}(1-1/p)^{-1}\ge\sum_{j\le B}1/j\) by unique factorization. For \(m>W\) reject \((m,W)>1\) immediately. Otherwise let
\[
 \mathcal A_m=\{a:1\le a<W,\ (m+a,W)=1\},\qquad
 g_m(t)=\operatorname{sinc}(\pi t/W)
 \prod_{a\in\mathcal A_m}\frac{\sin(\pi(t-a)/W)}{\sin(-\pi a/W)}
 \operatorname{sinc}(\delta t/4)^4 ,
 \qquad \operatorname{sinc} u=\sin(u)/u .
\]
Use continuous values at zero. Then \(g_m(0)=1\). Whenever \((l,W)=1\) and \(l\ne m\), the value \(g_m(l-m)\) vanishes. The first sinc handles the residue of m itself, and the product handles all the others. Both \(g_m\) and \(g_m'\) are \(O_{W,\delta}((1+|t|)^{-5})\), uniformly in m by periodic dependence. The radian frequency support lies in \([-\omega,\omega]\). In detail, \(\operatorname{sinc}(at)\) is the transform of uniform probability on \([-a,a]\), each sine contributes two point masses at \(\pm\pi/W\), and \(|\mathcal A_m|=\varphi(W)-1\). Thus \(g_m(t)=\int e^{i\lambda t}d\mu_m(\lambda)\) for a finite complex measure of bounded total variation depending only on \(W,\delta\). Evenness is unnecessary.

## 2. A real statistic for a possibly asymmetric profile

Put \(L=\log m,\ G_m(u)=g_m(mu)e^{-u^2/4}\) and
\[
 A(z)=m\int_{\mathbb R}G_m(u)e^{izu}du
     =2m\sqrt\pi\int e^{-(z+m\lambda)^2}d\mu_m(\lambda).
\]
Use \(z_\rho=(\rho-1/2)/i\). Define the truncated statistic
\[
 Y(m)=\frac{1}{\sqrt m\log m}
       \sum_{|\Im\rho|\le\alpha m} A(z_\rho)e^{iz_\rho L}.
\]
It is real by the symmetry \(z\mapsto-\bar z\) and reality of \(g_m\). In \(|\Im z|\le1/2\) the displayed Gaussian integral bounds \(|A(z)|\) outside the band by \(O(m e^{-(|\Re z|-m\omega)^2})\). The phase costs at most \(\sqrt m\). The usual zero count \(N(T)\ll T\log(2+T)\) implies an \(O(e^{-c m^2})\) truncation error for some \(c>0\) depending on the fixed margin.

For the radian transform \(\widehat h(y)=\int e^{-ity}h(t)dt\), take
\[
 \widehat h(y)=\frac{\pi\sqrt m}{\log m}
       [G_m(y-L)+G_m(-y-L)],\quad
 h(z)=\frac{A(z)e^{izL}+A(-z)e^{-izL}}{2\sqrt m\log m}.
\]
This h is even and entire, real on the real axis and rapidly decreasing in any fixed horizontal strip for each m. The involution \(z\mapsto-z\) identifies \(\sum_\rho h(z_\rho)\) with the untruncated statistic. The full [Guinand–Weil formula in the proof of Lemma 5, Carneiro–Chandee–Milinovich](https://arxiv.org/pdf/1309.1526#page=7) gives the sum as
\[
 P+D-\frac{\sqrt m}{\log m}\sum_{l\ge2}\frac{\Lambda(l)}{\sqrt l}
      [G_m(\log l-L)+G_m(-\log l-L)].
\]
Use the formula before any restriction to zeros on the critical line. Here \(\Lambda(p^r)=\log p\) and it vanishes elsewhere.

The pole term is exactly \(P=[A(-i/2)+m^{-1}A(i/2)]/\log m\). With \(\Psi=\Gamma'/\Gamma\), the [integral representation of the digamma function](https://dlmf.nist.gov/5.9.E12) gives
\[
 D=\frac{\Psi(1/4)-\log\pi}{2\pi}\widehat h(0)
  +\frac{1}{2\pi}\int_0^\infty \frac{e^{-t/4}}{1-e^{-t}}
                  [\widehat h(0)-\widehat h(t/2)]\,dt .
\]
On \(0<t\le1\) the difference gains t by differentiation, and the Gaussian centered at distance \(L-O(1)\) beats every inverse power of m, even after taking a derivative. For \(t\ge1\) the constant and reflected lobe have that same negligible bound after integration. Substitute \(u=t/2-L\) in the remaining lobe and replace \((1-e^{-t})^{-1}\) by 1. The error is \(O(m^{-3}/\log m)\) since \(e^{-t}=m^{-2}e^{-2u}\) and \(\int |G_m(u)|e^{-5u/2}du\ll 1/m\). The omitted lower tail is again negligible. Consequently
\[
 D=-A(i/2)/(m\log m)+O(m^{-3}/\log m),\qquad
 P+D=A(-i/2)/\log m+O(m^{-3}/\log m).
\]
Both \(A(\pm i/2)\) are bounded by absolute integration. No symmetry of A was used.

## 3. Leakage and the threshold

The reflected term and the direct term outside \([m/2,2m]\) contribute \(O(m^{-4})\): the profile supplies \(O(m^{-5})\), while summing \(\sqrt{m/l}(\log l/\log m)\) against the remaining Gaussian costs \(O(m)\) by dyadic subdivision in \(l/m\). The reflected Gaussian is bounded by the direct one for \(l\ge2\).

For local \(j=l-m\), \(m\log(l/m)=j+O(j^2/m)\) with the same sign and comparable size. Replacing the direct kernel including its factor \(\sqrt{m/l}(\log l/\log m)e^{-\log^2(l/m)/4}\) by \(g_m(j)\) costs \(O(1/m)\) in total. Indeed the prefactor error is \(O(|j|/m)\), and \(\sum_j(|j|+j^2)(1+|j|)^{-5}<\infty\). Use \(0\le w(l)=\Lambda(l)/\log l\le1\).

Among the remaining terms, all allowable positions except m vanish. At a forbidden position with positive weight we necessarily have \(l=p^r,\ p\mid W\). Thus \(w(l)\le\log W/\log(m/2)\), and the sum of absolute kernel values is uniformly bounded. It follows that
\[
 -Y(m)=w(m)+O_{W,\delta,\alpha}(1/\log m).
\]
For m prime the target is 1, for m composite at most \(1/2\). The test \(-Y(m)>3/4\) is therefore exact for all sufficiently large admissible m. One may add the known pole approximation \(A(-i/2)/\log m\), or subtract the explicit contributions of the finitely many base primes dividing W from the estimated arithmetic signal. Neither is needed for this conclusion.

The order of choices is fixed \(\alpha\), then fixed \(W,\delta\), then sufficiently large m. This gives no uniform estimate as the wheel changes. The number of zeros for any fixed positive \(\alpha\) still has order \(m\log m\). The theorem assumes accurate full complex zeros and gives no procedure for obtaining them cheaply. For numerical certification the truncation and arithmetic errors as well as errors in the zeros must fit strictly within the quarter-unit margin.

## 4. A growing wheel and an explicit sublinear height

A separate uniform estimate allows the wheel to grow. For all sufficiently large m put
\[
 W=\max\{p_1\cdots p_j:p_1\cdots p_j\le\sqrt{\log m}\},\qquad
 \delta=1/W,\qquad
 T_m=m\left(\pi\frac{\varphi(W)}W+\frac2W\right),
\]
where the primes start at 2 in increasing order. Reject \((m,W)>1\) as in §1. Now \(W\to\infty\), so \(T_m=o(m)\) by the same Euler product argument. In the definition of Y use \(T_m\) instead of \(\alpha m\).

The constants can be tracked without knowing the distribution of primes in residue classes. Each sine in the denominator has absolute value at least \(2/W\), by concavity on the nearest half-period. Thus the product of reciprocal denominators is bounded by \((W/2)^{\varphi(W)-1}\). The total variation of the spectral measure in §1 obeys this same bound. The five sinc factors and their first derivatives have envelopes \(O(W/(1+|t|))\) individually, by the explicit derivative away from zero and a bounded derivative near zero. The product rule and the bounded sine numerators consequently give
\[
 \|\mu_m\|_{\rm TV}+
 \sup_t(1+|t|)^5\big(|g_m(t)|+|g'_m(t)|\big)
 \le M_m=\exp(O(W\log(2W)))=m^{o(1)}.
\]
Every profile bound in §§2–3 is linear in this majorant. In particular \(|A(\pm i/2)|\ll M_m\). In the digamma estimate the tail at distance \(\log m-O(1)\) still beats all inverse powers. For the zero sum the distance to the edge of the frequency band is \(m/W\), so its omitted tail is \(O(M_m m^{O(1)}\exp(-c m^2/W^2))\) for an absolute \(c>0\). Here one may sum first over successive unit intervals beyond \(T_m\), bounding the number in each by the total count up to its upper endpoint. This argument uses no constant for a fixed positive fractional bandwidth margin.

Terms of size \(M_m/\log m\) can no longer be discarded. Define the corrected score
\[
 Q(m)=\frac{A(-i/2)}{\log m}-Y(m)
 -\sum_{p\mid W,\ p\ {\rm prime}}\,
   \sum_{\substack{r\ge1\\m/2\le p^r\le 2m}}
       \frac1r\,g_m(p^r-m).
\]
The inner correction uses only the primes already in the wheel. It removes the forbidden positions **exactly in the local approximation**. There is no second subtraction of an exact logarithmic kernel. From §§2–3,
\[
 Q(m)=w(m)+O(M_m/m)=w(m)+O(m^{-1+o(1)}).
\]
The error includes the replacement of the direct arithmetic kernel, including every forbidden position. It does not divide by a possibly small value of A. Thus \(Q(m)>3/4\) decides primality for all sufficiently large admissible m. This is a pointwise decision based on full complex zeros. It gives no lower bound for the number of successes on any sequence. The sublinear height does not imply a sublinear number of zeros. Indeed \(T_m\ge 2m/\sqrt{\log m}\), and the Riemann–von Mangoldt formula gives \(N(T_m)\gg m\sqrt{\log m}\). No stability under fixed-precision input or running-time guarantee is asserted.

## 5. A fixed-wheel illustration at W = 6

[Individual scores, CSV](data/sparse.csv) · [Arithmetic checker](data/shifted-sparse-check.py.txt) · [Companion block data](data/shifted.csv) · [Reader's introduction](sparse.html).

Take \(b=\pi/6,\ \delta=\pi/15\), and choose \(a=2\) for \(m\equiv5\pmod6\), \(a=-2\) for \(m\equiv1\pmod6\), equivalent to the corresponding residue in §1. The profile is
\[
 g_m(t)=\operatorname{sinc}(bt)\operatorname{sinc}^4(\pi t/60)
 [\cos(bt)-\cot(ba)\sin(bt)].
\]
Its radian frequency support is within \(0.4\pi\). For this numerical check we omitted the Gaussian in the amplitude, used positive critical-line ordinates through \(0.41\pi m\) and their conjugate contributions, and replaced the pole by its leading value \(3/\log m\). These are finite approximations. The second absolute moment of the profile bounds the change in each real-axis amplitude by \(O(m^{-2})\). [Platt and Trudgian](https://arxiv.org/abs/2004.09765) cover the zero heights used here.

For reconstruction let \(V(q)\) be \(2\pi\) times the density of the sum of an independent uniform variable on \([-b,b]\) and four independent uniforms on \([-\pi/60,\pi/60]\). Use the positive-sign transform
\[
 A_0(q)=[V(q+b)+V(q-b)+i\cot(ba)(V(q+b)-V(q-b))]/2.
\]
Thus \(A_0(0)=3\), and the recorded estimate is
\(3/\log m-2\Re\sum_{0<\gamma\le 0.41\pi m} A_0(\gamma/m)e^{i\gamma\log m}/(\sqrt m\log m)\).
The concentration near powers was tested separately by also subtracting the finite power sum in §4 for bases 2 and 3. This is a fixed-wheel experiment with no growing wheel.

The CSV includes both endpoints for every multiple of six in \((15600,16200]\) and a separate stress set of all positive multiples of six within 60 of a power of 2 or 3 in \([500,43000]\). The latter condition applies to the anchor, not the center. A blank correction field means that the second variant was not run. The checker verifies the labels, the stress correction and the classifications at the strict threshold \(3/4\). It does not recompute the zeros. Run it beside both CSV files with Python 3.9 or later, assertions enabled.

**Invitation to review.** Check the asymmetric transform sign, pole terms, dependence on W in §4 and the difference between height and zero count. Please return proposed corrections to the reader for review. We claim neither priority nor a speed advantage.
