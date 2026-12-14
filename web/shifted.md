# A single shifted product of zeta-zero sums for a smooth twin-prime count

**Research note · Not peer reviewed.** All logarithms are natural. We give an asymptotic identity with absolute error tending to zero. Its proof uses the full nontrivial zeros of the Riemann zeta function with multiplicity, without assuming RH. Establishing a positive lower bound on a sequence of blocks remains a separate problem.

## 1. Statement and order of choices

Fix \(\epsilon>0\). Choose \(R>1/2,\ 0<\tau<1/10\) with \(2\pi R(1+\tau)<\pi+\epsilon\). Choose \(0<c<\pi/6\) and a real \(f\in C_c^\infty((1,2))\), \(0\le f\le1,\ f(3/2)=1\). Extend f by zero. Every profile and cutoff below is fixed as \(X\to\infty\).

With S defined explicitly in §3 we claim
\[
 3S(X)=P_2(X)+O(1/\log X),\qquad
 P_h(X)=\sum_{p\ \mathrm{prime}} f(p/X)\mathbf1_{\mathbb P}(p+h).
 \tag{1}
\]
The constant may depend on all fixed choices. This counts ordered pairs with specified signed difference. A single prime enters at the left endpoint. No prime labels are required in S. For each center n the data consist of all zeros \(\rho\) with \(|\Im\rho|\le(\pi+\epsilon)n\), including their real parts. One common list up to \(2(\pi+\epsilon)X\) suffices for the block. The statement concerns exact input and exact evaluation.

## 2. Two normalizations

Write \(\mathcal F a(\xi)=\int a(t)e^{-2\pi i\xi t}dt\) for the cyclic transform. Choose an even real nonnegative smooth bump G supported on \([-R,R]\), strictly positive on \([-1/2,1/2]\). For instance use \(\exp(-1/(1-(\xi/R)^2))\) inside the support and zero outside. Define
\[
 P_i^{\rm per}(\xi)=\sum_{j\in\mathbb Z}G(\xi+j)^i\quad(i=1,2),\qquad
 \mathcal Fg=G/\sqrt{P_2^{\rm per}},\qquad \mathcal Fd=G/P_1^{\rm per}.
\]
The denominators are smooth, periodic and bounded below by a positive constant, by translating to the nearest integer. Thus g and d are even real Schwartz functions. Parseval and Fourier inversion, splitting the integral into unit intervals, give for every integer h
\[
 C_h:=\int g(t)g(t+h)dt=\int_0^1 e^{2\pi i h\xi}\sum_j |\mathcal Fg(\xi+j)|^2d\xi=\mathbf1_{h=0},
 \qquad d(h)=\int_0^1 e^{2\pi i h\xi}\sum_j\mathcal Fd(\xi+j)d\xi=\mathbf1_{h=0}.
 \tag{2}
\]
Orthogonality of translates belongs to g. Cardinal sampling belongs to d. In general g need not be cardinal.

## 3. Spectral inputs

For \(a\in\{g,d\}\), integer \(m\ge2\) and real v, put
\[
 \begin{split}
 G_{m,a}(u)&=a(mu)e^{-u^2/4},\\
 A_{m,a}(z)&=m\int G_{m,a}(u)e^{izu}du
   =2m\sqrt\pi\int \mathcal Fa(\xi)e^{-(z-2\pi m\xi)^2}d\xi,\\
 z_\rho&=(\rho-1/2)/i,\qquad
 Y_{m,a}^{[n]}(v)=\frac{\sum_{|\Im\rho|\le(\pi+\epsilon)n}A_{m,a}(z_\rho)e^{iz_\rho(\log m+v)}}
 {\sqrt m\log m}.
 \end{split}
\]
The second expression for A uses evenness. Each ordinate cutoff includes both signs. The involution \(z\mapsto-\bar z\) makes Y real. Define \(\mathcal D_n\) as the set of all distinct integers \(l=b^r,\ b,r\ge2\) integers, with \(|l-n|<\tau n\). Include composite bases and count every integer only once. For \(m=n,n+1,n+2,n+3\), set
\[
 \widetilde w_n(l)=\frac{\mathcal Fd(0)}{\log l}-Y_{l,d}^{[n]}(0),\qquad
 Z_{m}^{[n]}(v)=Y_{m,g}^{[n]}(v)+\sum_{l\in\mathcal D_n}
 \widetilde w_n(l)\frac{\sqrt m\log l}{\sqrt l\log m}G_{m,g}(\log l-\log m-v).
\]
Use any even real \(\Phi\in C_c^\infty(\mathbb R)\text{ supported in }[-2,2]\) with \(\Phi(0)=1\). Use even real \(\psi\in C_c^\infty(\mathbb R)\text{ supported in }[-\tau/4,\tau/4]\) equal to 1 near zero. For \(H=cX\), take
\[
 W_H(v)=\frac1{2\pi}\int_{\mathbb R}\Phi(u/H)e^{-iuv}du=H W_1(Hv).
\]
This weight has integral 1 and absolute moments of order j bounded by \(O_j(H^{-j})\). Define
\[
 A_n(v)=Z_n^{[n]}(v)-Z_{n+1}^{[n]}(v),\quad B_n(v)=Z_{n+2}^{[n]}(v)-Z_{n+3}^{[n]}(v),
\quad S(X)=\sum_{X<n\le2X,\ 6\mid n} f(n/X)\int\psi(v)W_H(v)A_n(v)B_n(v)dv .
\]
Keep all diagonal terms. In the product of two original Y sums one can relabel the second index \(z'\mapsto-z'\). Its v-weight is the entire function \(\int\psi(v)W_H(v)e^{iv(z-z')}dv\). A sharp cutoff in real ordinate difference would change the problem. The auxiliary power corrections also create mixed and deterministic terms.

## 4. Reduction by the explicit formula

We give details to separate the unconditional argument from any ordinate-only approximation. All main and auxiliary indices satisfy \(m\asymp X,\ m\le(1+\tau)n\) for large X. For \(|\Im z|\le1/2\) beyond \(2\pi m R\) in absolute real part,
\[
 |A_{m,a}(z)|\ll m\exp[-(|\Re z|-2\pi mR)^2].
\]
The phase costs \(O(\sqrt m)\) for bounded v. The Riemann–von Mangoldt bound \(N(T)\ll T\log(2+T)\) and the strictly positive fractional margin imply an \(O(e^{-c_1 X^2})\) error upon completing the zero sums, also after polynomially many uses, for some \(c_1>0\).

Now use the **radian** convention \(\widehat h(y)=\int h(t)e^{-ity}dt\). For \(L=\log m+v\), take
\[
 \widehat h(y)=\frac{\pi\sqrt m}{\log m}
 [G_{m,a}(y-L)+G_{m,a}(-y-L)],\qquad
 h(z)=A_{m,a}(z)\cos(zL)/(\sqrt m\log m).
\]
This even test is entire, real on the line and rapidly decreasing on every fixed horizontal strip for each m. The involution \(z\mapsto-z\) identifies its full zero sum with the completed Y. Use the unconditional identity stated in the **proof** of [Carneiro–Chandee–Milinovich, Lemma 5, p. 7](https://arxiv.org/pdf/1309.1526#page=7). Their transform at \(\log l/(2\pi)\) equals ours at \(\log l\). With \(\Lambda(l)=\log p\) for \(l=p^r,\ r\ge1\), zero otherwise, one obtains
\[
 \sum_\rho h(z_\rho)=P+D-\frac{\sqrt m}{\log m}\sum_{l\ge2}\frac{\Lambda(l)}{\sqrt l}
   [G_{m,a}(\log l-L)+G_{m,a}(-\log l-L)].
 \tag{3}
\]
The poles give \(P=A_{m,a}(i/2)(e^{v/2}+e^{-v/2}/m)/\log m\). Evenness, bounded second derivative of \(e^{-u^2/4}\cosh(u/2)\), and a finite absolute second moment give \(A_{m,a}(i/2)=\mathcal Fa(0)+O(m^{-2})\). By [the digamma integral, DLMF 5.9.12](https://dlmf.nist.gov/5.9.E12), writing \(\Psi=\Gamma'/\Gamma\),
\[
 D=\frac{\Psi(1/4)-\log\pi}{2\pi}\widehat h(0)
  +\frac1{2\pi}\int_0^\infty\frac{e^{-t/4}}{1-e^{-t}}
                  [\widehat h(0)-\widehat h(t/2)]dt .
\]
For \(t\le1\) differentiation gains t while the Gaussian at distance \(\log m-O(1)\) dominates every fixed power of m. The constant and reflected lobe for \(t\ge1\) have equally negligible integrated contributions. In the direct lobe substitute \(u=t/2-L\), use \(1/(1-e^{-t})=1+O(e^{-t})\) there, and extend the lower tail by the same Gaussian bound. Since \(\int |G_{m,a}(u)|e^{-5u/2}du\ll1/m\), this gives
\[
 D=-A_{m,a}(i/2)e^{-v/2}/(m\log m)+O(m^{-3}/\log m).
\]

Put \(w(l)=\Lambda(l)/\log l,\ b=me^v\). In (3) the entire reflected sum and the direct sum outside \([X/2,4X]\) are \(O(X^{-3})\). Indeed the profile supplies \(O(X^{-4})\) away from b by a fixed fractional distance. Summing the Gaussian times \(\sqrt{m/l}\log l/\log m\) costs \(O(X)\) by dyadic subdivision in \(l/m\). The reflected Gaussian is bounded by the direct one. Locally let \(j=l-b\). Then \(m\log(l/b)\) has the sign and comparable magnitude of j, and differs by \(O(|v||j|+j^2/X)\). The prefactor \(\sqrt{m/l}(\log l/\log m)e^{-\log^2(l/b)/4}\) differs from 1 by \(O(|v|+|j|/X)\). Using \(0\le w\le1\) and the \((1+|j|)^{-4}\) envelope for a and its derivative yields
\[
 Y_{m,a}^{[n]}(v)=e^{v/2}\mathcal Fa(0)/\log m-\sum_{l\ge2} w(l)a(b-l)+O(|v|+X^{-1}).
 \tag{4}
\]
All bounds apply uniformly on the support of ψ for the nodes used here, including \(m=l\) at \(v=0\) in the auxiliary evaluations.

Equation (2) now gives \(\widetilde w_n(l)=w(l)+O(X^{-1})\). For the four main nodes, b is at distance \(\gg_\tau X\) from both ends of the local power list. The total error in replacing its weights is \(O(X^{-1})\) by the summable envelope, and omitted powers outside the list cost \(O_\tau(X^{-3})\). The plus sign in Z cancels the negative direct term in (3). Removing every perfect power leaves precisely the prime indicator in (4).

## 5. Summing the errors

Let \(Q(y)=\sum_p g(y-p)\) over primes. It and its derivative are bounded by absolute summation. With \(y=n e^v\), replace \((n+i)e^v\) by \(y+i\), \(0\le i\le3\), at cost \(O(|v|)\). The pole approximation cancels within each difference up to \(O(1/X)\). Thus A and B have main terms \(Q(y+1)-Q(y)\) and \(Q(y+3)-Q(y+2)\), each with error \(O(|v|+1/X)\). Call the product of main terms M(y).

For fixed v on the support of ψ, each main term has summed absolute value \(O(X/\log X)\) over the centers. Each prime comparable to X contributes \(O(1)\) by the spacing of \(ne^v\), and the elementary Chebyshev bound counts \(O(X/\log X)\) such primes. More distant integers contribute a negligible tail. The same argument gives \(\int_{X/2}^{4X}|M(y)|dy\ll X/\log X\) by boundedness of the second factor. The mixed errors in the product therefore cost \(O(1/\log X)\) on integration using the first absolute moment of \(W_H\). The product of errors costs \(O(1/X)\) using its second moment. Extend the integral of the **bounded model** to the whole line without ψ at cost \(O_N(XH^{-N})\) for every fixed N.

The resulting density against M is \(y^{-1}\sum_{6\mid n,\ n>0} f(n/X)W_H(\log(y/n))\) for \(y>0\). Its absolute integral outside \([X/2,4X]\) is \(O_N(XH^{-N})\). Inside, replace the logarithm by \((y-n)/y\). These arguments are comparable with the same sign and differ by \(O((y-n)^2/y^2)\). The pointwise error is at most
\[
 \frac{C_N H^2}{y^3}\sum_{6\mid n}(y-n)^2(1+(H/y)|y-n|)^{-N}\ll X^{-1}
\]
for \(N>3\). On the linearized expression extend by zero to the full lattice and replace \(f(n/X)\) by \(f(y/X)\) at cost \(O(1/X)\) by the first discrete absolute moment. [Poisson summation, Theorem 16.3](https://math.mit.edu/classes/18.785/2015fa/LectureNotes16.pdf#page=2) gives
\[
 y^{-1}\sum_{6\mid n}W_H((y-n)/y)
 =\tfrac16\sum_{j\in\mathbb Z}e^{2\pi i j y/6}\Phi(\pi j y/(3H)).
\]
On the support of \(f(y/X)\), \(\pi y/(3H)>2\), so only \(1/6\) survives. Integration of the pointwise density error against M costs \(O(1/\log X)\).

Finally expand \(\int f(y/X)M(y)dy\) and move the weight to the first prime p. The change is \(O(1/\log X)\) by \(|f(y/X)-f(p/X)|\ll|y-p|/X\), the absolute first moment of g, boundedness of the second profile and the same prime count. When one argument lies outside the broad range and the other in the support, the distant tails suffice even summing over integers. With signed gap \(h=p'-p\), the coefficient is \(2C_{2-h}-C_{1-h}-C_{3-h}\). By (2) only h equal to 1, 2 or 3 remains, with weights \(-1,2,-1\). At large X neither odd gap can occur. Hence \(6S=2P_2+O(1/\log X)\), proving (1).

## 6. Consequences and points for review

Infinitely many twins are equivalent to \(\limsup_{X\to\infty,\ X\in\mathbb N}3S(X)\ge1\). If there are finitely many, the right side of (1) vanishes in the limit. Otherwise take X nearest to \(2p/3\) along unbounded left endpoints. Then \(f(p/X)\to1\), and all other weights are nonnegative. Sampling only powers of two need not hit the peak.

The proof needs no estimates on prime pairs. It relies on ordinary zeta symmetries, the full explicit formula, a zero-count upper bound, the elementary upper bound on the number of primes, and Fourier analysis. The normalization is standard orthogonalization of translates. The application here is submitted for scrutiny without a priority claim.

Please check the complex zero pairing, the \(2\pi\) conventions, the local cutoff for the auxiliary powers, the summation of the mixed errors, and the density replacement at the two boundaries. A uniform relative estimate on a large energy need not control a single pair. No independent lower bound on S, computational speedup or finite-precision certification follows here.

## 7. A finite check

[Five blocks, CSV](data/shifted.csv) · [Arithmetic checker](data/shifted-sparse-check.py.txt) · [Companion wheel data](data/sparse.csv) · [Reader's introduction](shifted.html).

Take \(R=5/8,\tau=0.09,c=1/2\). Write \(s(x)=(1+\exp(1/x-1/(1-x)))^{-1}\) on \(0<x<1\), extended by 0 to the left and 1 to the right. Use
\[
 G(t)=1-s(4(|t|-3/8)),\quad
 f(t)=s((t-1.05)/0.15)s((1.95-t)/0.15),\quad
 \Phi(t)=1-s(|t|-1),\quad
 \psi(v)=1-s(20|v|/\tau-4).
\]
Here \(P_1^{\rm per}=1\). Numerically we used the positive critical-line ordinates with conjugate terms, cutting each node at \(\lceil2\pi Rm+3\sqrt{\log m}\rceil\), within the common height \(4.5n\) on this sample. This additional finite cutoff differs from the theoretical fixed-margin one in §4. [Platt and Trudgian](https://arxiv.org/abs/2004.09765) verified the critical-line property well beyond the heights involved. The maximum height 39,280 includes 48,392 positive zeros. This does not certify the floating-point evaluation.

We integrated the Gaussian average by Gauss–Hermite quadrature, the smooth transition of the window by Gauss–Legendre quadrature and the product on a grid in v. The highest-resolution corrected result at X = 600 changed by less than \(8\times10^{-9}\) on increasing the inner quadratures, interpolation resolution and height cutoff together. Its discrepancy against the weighted count was about 0.262. This difference is much larger than the measured change under refinement.

The first four block sizes were fixed before measurement. X = 4,800 was an extension using the same parameters. The CSV gives the arithmetic target, the uncorrected product, the correction inferred from zeros, and a diagnostic substitution of exact weights on powers only. The last column still requires numerical quadrature. The checker recomputes the arithmetic targets, not the spectral sums. Keep both CSV files beside the checker and run it with Python 3.9 or later and assertions enabled.

**Invitation to review.** Reconstruct (1) from (2)–(4) and test the uniform error at both boundaries. Distinguish evidence from these finite checks from control of the limiting lower bound. Please return any proposed corrections to the reader for review. No priority claim or speed comparison is intended.
