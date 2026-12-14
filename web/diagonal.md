# Five weights and a mirror

Twin primes · Note 04 · Princ Prime Math Lab
Educational research note for independent review. No priority claim.

**Question.** Can we separate a specific pairing of zeta zeros from a sum that detects twin primes, and keep the total cost of that separation finite? Here “cost” means the sum of absolute contributions over centers, not runtime.

**Result.** With five positive weights and reflection we get a difference-phase diagonal of order \(1/(n^2\log n)\). The remaining part equals the twin indicator up to \(O(n^{-3/2})\) at the centers specified below. Both statements concern the complete sums, without assuming the Riemann hypothesis. Neither supplies a lower bound for the frequency of twin primes. For numerical estimation of the full indicator, a simpler quadratic interpolation did better in our two small tests.

## 1. Sampling the zeros

Take integer centers \(n\ge18\) divisible by six. Skip a center if either endpoint \(n\pm1\) is \(b^j\) for integers \(b,j\ge2\). This removes higher prime powers and possibly other composites, with no loss of genuine twins. Apart from a finite prefix, all twin primes have such a center. Use natural logarithms and let \(I_e\) indicate primality of \(n+e\) for \(e=\pm1\), with \(I=I_{-1}I_1\).

Write \(\operatorname{sinc}(t)=\sin(t)/t\), extended by 1. For integers \(m>1\), set
\[
 g(y)=\operatorname{sinc}^4(\pi y),\qquad G_m(v)=g(mv)e^{-v^2/4},
 \qquad
 \widehat h_m(v)=\frac{\pi\sqrt m}{\log m}
       [G_m(v-\log m)+G_m(v+\log m)] .
\]
Our Fourier transform uses \(e^{-itv}\), with inverse \(e^{itv}/(2\pi)\). For a nontrivial zeta zero \(\rho=\beta+i\gamma\), put \(z_\rho=(\rho-1/2)/i\). Define
\[
 A_m(z)=\int_{\mathbb R}g(y)e^{-y^2/(4m^2)}e^{izy/m}\,dy,\quad
 U_m=\sum_\rho h_m(z_\rho)
     =\sum_\rho\frac{A_m(z_\rho)e^{iz_\rho\log m}}{\sqrt m\log m}.
\]
Inversion gives the cosine in place of the exponential in the last expression. Symmetry under \(\rho\mapsto1-\rho\) gives the displayed equality. Count both signs and every copy of each zero. The choice of exponential expansion matters when we split products.

The Fourier transform of \(g\) with frequency \(2\pi x\) is the fourfold convolution of the indicator of \([-1/2,1/2]\). This even cubic spline \(B\) equals \((4-6x^2+3x^3)/6\) for \(0\le x\le1\), \((2-x)^3/6\) for \(1\le x\le2\), and zero beyond 2. Thus
\[
 A_m(z)=2m\sqrt\pi\int_{-2}^2 B(x)e^{-(z-2\pi mx)^2}\,dx .
\]
This gives entire test functions with Gaussian tails in each fixed horizontal strip and absolute convergence. It also bounds the error from cutting at
\(T_m=\lceil4\pi m+3\sqrt{\log m}\rceil\) by \(O(m^{-7})\). Indeed \(|A_m|\ll m\exp[-(|\gamma|-4\pi m)^2]\) beyond the support for \(|\Im z|\le1/2\), and \(|e^{iz\log m}|\le\sqrt m\). Sum over successive unit intervals using \(O(\log(T+2))\) zeros per interval by Riemann–von Mangoldt. An ordinate-only calculation additionally needs complete critical-line data up to the cutoff.

## 2. Why a shift by six works

We show
\[
 U_m=J(m)-\frac{\Lambda(m)}{\log m}+O(m^{-3/2}),\qquad
 J(m)=\frac{2}{3\log m}.
\]
Here \(\Lambda(p^j)=\log p\) and \(\Lambda\) vanishes elsewhere. Use the general explicit formula in the [proof of Lemma 5, Carneiro, Chandee and Milinovich](https://arxiv.org/pdf/1309.1526#page=7), before the RH specialization. In our frequency convention the pole term is \(P_m=h_m(i/2)+h_m(-i/2)\). With the gamma term \(E_m\) below, the identity is
\[
 U_m=P_m+E_m-\frac1\pi\sum_{l\ge2}
           \frac{\Lambda(l)}{\sqrt l}\widehat h_m(\log l).
\]
The central direct term \(l=m\) gives the claimed arithmetic weight. In the direct lobe for \(l=m+j\in[m/2,2m]\), \(j\ne0\), use \(m\log(1+j/m)=j+O(j^2/m)\) with magnitude comparable to \(|j|\). The sinc zeros at nonzero integers give \(O(\min(|j|^4/m^4,|j|^{-4}))\) per term including the prefactor. Split at \(\sqrt m\). Outside this interval the sinc factor is \(O(m^{-4})\), as it is everywhere in the reflected lobe. The remaining factors sum to \(O(m)\). Indeed on \(2^h m\le l<2^{h+1}m\) they sum to at most \(O(m2^{h/2}(1+|h|)e^{-c h^2})\) for some \(c>0\), since \(\log(lm)\ge|\log(l/m)|\). These estimates give the stated leakage.

Put \(I_m^*=\int G_m(v)e^{v/2}\,dv\). Inversion gives \(P_m=(m+1)I_m^*/\log m\). The [digamma integral](https://dlmf.nist.gov/5.9.E12) gives
\[
 E_m=\frac{\psi(1/4)-\log\pi}{2\pi}\widehat h_m(0)
 +\frac1{2\pi}\int_0^\infty
 \frac{e^{-t/4}(\widehat h_m(0)-\widehat h_m(t/2))}{1-e^{-t}}\,dt .
\]
On \(0\le t\le1\) apply the mean value theorem to the difference. Both lobes are at distance at least \(\log m-1/2\), so the Gaussian beats any fixed inverse power, even after differentiation. On \(t\ge1\) the constant and reflected lobe are likewise negligible. In the direct lobe put \(v=t/2-\log m\), replace the denominator by 1 and extend to the real line. The extension costs less than any inverse power, while the replacement costs \(O(m^{-3}/\log m)\) since \(e^{-t}=m^{-2}e^{-2v}\) and \(\int |G_m(v)|e^{-5v/2}dv=O(1/m)\). Hence
\(E_m=-I_m^*/\log m+O(m^{-3}/\log m)\) by evenness. Finally
\[
 m I_m^*=\int g(y)e^{-y^2/(4m^2)}\cosh(y/(2m))\,dy
         =B(0)+O(m^{-2}).
\]
The smooth multiplier has zero first derivative at zero and bounded second derivative in its scaled argument, and \(\int y^2g(y)dy<\infty\).

The three reference nodes \(m=n-6,n,n+6\) have two distinct prime divisors. Their arithmetic weights vanish. At the two endpoints the mask ensures \(\Lambda(n+e)/\log(n+e)=I_e\). Interpolate the reference values at each endpoint and subtract its measured value.
\[
 Q_e=U_n+\frac{e}{12}(U_{n+6}-U_{n-6})
      +\frac{U_{n+6}+U_{n-6}-2U_n}{72}-U_{n+e}.
\]
These coefficients reproduce the zeroth, first and second moments \(1,e,e^2\). Already the linear version omitting the term with denominator 72 gives \(I_e+O(n^{-3/2})\), since \(J''(m)=O(m^{-2}/\log^2m)\). The quadratic version has the same guaranteed order with this kernel. For \(Q_{-1}Q_1\), the absolute error summed over \(X<n\le2X\) is \(O(X^{-1/2}/\log X)\). Linear error terms multiply actual prime indicators at most \(2\pi(2X+1)\) times, where \(\pi(y)\) counts primes, and the quadratic errors sum to \(O(X^{-2})\).

## 3. Which diagonal?

In \(U_mU_k\) pair each copy of \(\rho\) with one corresponding copy of \(1-\rho\) in the second factor. The resulting difference-phase contribution, averaged over both signs, is exactly
\[
 D(m,k)=\sum_\rho\frac{A_m(z_\rho)A_k(z_\rho)
                 \cos(z_\rho\log(m/k))}{\sqrt{mk}\log m\log k}.
\]
All other ordered pairs belong to the remainder, including same-sign phases. A zero of multiplicity \(h\) supplies \(h\) matched terms from that location. Matching every copy to every opposite copy would change the definition.

For shifts \(r,s\in\{-6,0,6\}\) put
\[
 V_{r,s}=(U_{n+r}-U_{n-1})(U_{n+s}-U_{n+1}),\qquad
 D^\Delta_{r,s}=D(n+r,n+s)-D(n+r,n+1)-D(n-1,n+s)+D(n-1,n+1).
\]
A bar over either indexed expression means average with the term indexed by \((-s,-r)\). Define
\[
 (C_d,L_d)=\int_{-2}^2 B(x)^2\cos(2\pi dx)(1,\log|x|)\,dx,\qquad
 Y^\Delta_{r,s}=Y_{r-s}-Y_{r-1}-Y_{s+1}+Y_2\quad(Y=C,L).
\]
Both arrays are even in \(d\), so the two differences are invariant under reflection. Write \(H=\log n\). We claim
\[
 \overline{D^\Delta}_{r,s}=
 \frac{C^\Delta_{r,s}}H+\frac{L^\Delta_{r,s}}{H^2}
       +O\!\left(\frac1{n^2H}\right).
\]
Without reflection the error is \(O(1/(nH))\).

**First symmetry.** For \(m=n+p,\ k=n+q\) at fixed shifts, restrict to \(|\gamma|\le5\pi n\) by the Gaussian bound. The symmetry \(\rho\leftrightarrow1-\bar\rho\) cancels first-order terms in the imaginary displacement from \(\gamma\) to \(z_\rho\). This symmetry is separate from the matching rule. The second derivative of the numerator with respect to \(z\) is uniformly \(O(n^{-2})\) in the strip. To see this, differentiate under the integral for \(A_m\) up to twice, absorb \(e^{|y|/(2m)}\) in the Gaussian, use the finite second moment and note \(\log(m/k)=O(1/n)\). Replacing the paired arguments by real ordinates thus costs \(O(n^{-2})\) per term before normalization.

**Second symmetry.** With \(x=\gamma/(2\pi n)\), \(d=p-q\), uniformly on this compact range,
\[
 \begin{aligned}
 A_{n+p}(\gamma)&=B(x)-pxB'(x)/n+O(n^{-2}),\\
 \gamma\log((n+p)/(n+q))&=2\pi x[d-(p^2-q^2)/(2n)]+O(n^{-2}),\\
 \frac{nH^2}{\sqrt{mk}\log m\log k}
 &=1-(p+q)(1/2+1/H)/n+O(n^{-2}).
 \end{aligned}
\]
The first formula follows by dropping the Gaussian at a cost \(O(n^{-2})\) and expanding \(B(nx/(n+p))\), valid across knots since \(B\in C^2\). Reflection \((p,q)\mapsto(-q,-p)\) preserves \(d\) and flips all first-order corrections in the product. This reflects the two negative terms of the difference into one another. The profile of each averaged pair is \(B(x)^2\cos(2\pi dx)\) to \(O(n^{-2})\). There are \(O(nH)\) zeros, so division by \(nH^2\) gives total error \(O(1/(n^2H))\).

**Counting zeros.** Let \(f\) be the signed sum of the four profiles. Then \(f\in C_c^2\) and \(f(0)=f'(0)=0\). For the count \(N(t)\) of positive ordinates with multiplicities set
\[
 Q(t)=N(t)-\frac{t}{2\pi}\log\frac{t}{2\pi e}-\frac78,\quad
 R(t)=\int_0^t Q(v)\,dv .
\]
[Brent, Platt and Trudgian, equations (8)–(10)](https://arxiv.org/pdf/2009.13791#page=5) give \(Q-S=O(1/t)\) at large heights and \(\int_0^t S(v)\,dv=O(\log(t+2))\) for the argument term. Thus \(R(t)=O(\log(t+2))\). Half weights at jumps have no effect on the counting measure. For \(F(t)=f(t/(2\pi n))\), two integrations by parts give
\[
 \int_{0^+}^\infty F\,dQ=-\int_0^\infty F'Q\,dt
       =\int_0^\infty F''R\,dt=O(H/n).
\]
The boundary terms vanish by \(F(0)=R(0)=0\), and \(\|F''\|_1=O(1/n)\). For a single pair before taking differences the boundary at zero could contribute \(O(1)\). Doubling for both signs and dividing by \(nH^2\) gives the required remainder. The smooth density becomes \(n(H+\log x)\,dx\) under \(t=2\pi nx\) on the positive half, giving exactly the two coefficients above.

## 4. A finite certificate and an infinite estimate

Take the following five columns \((1,r,s,C^\Delta_{r,s},L^\Delta_{r,s})^\mathsf{T}\) of a matrix \(M\), and define the weights **exactly** by \(Mw=(1,-1,1,0,0)^\mathsf{T}\).

| r | s | w, rounded for display |
|---:|---:|---:|
| −6 | 6 | 0.434903997627276 |
| 0 | −6 | 0.145622949788992 |
| 0 | 0 | 0.005612771834132 |
| 0 | 6 | 0.145622949788992 |
| 6 | −6 | 0.268237330960609 |

The [interval checker](data/diagonal-check.py.txt) encloses the determinant between 13.63405 and 13.63406 and every weight above 0.005612 using Arb at 145-bit precision. Near the logarithmic endpoint it uses \(x=e^{-t}\), truncating at \(t=64\). Since \(B^2\le4/9\), each doubled tail is at most \((8/9)\cdot65e^{-64}\). As a cross-check, integrating the two polynomial pieces by parts gives \(C_0=151/315\) and \(C_d=16/[3(2\pi d)^4]+400/(2\pi d)^6\) for nonzero integer \(d\). The checks use no zero data. Fixed rounded decimals could leave a nonsummable term and must not replace the exact solution in the theorem.

Let
\[
 S_n=\sum w_{r,s}\overline V_{r,s},\quad
 d_n=\sum w_{r,s}\overline{D^\Delta}_{r,s},\quad
 R_n=S_n-d_n .
\]
This is an average of products. Multiplying the averaged factors would change their joint weights. Reflection preserves the two required mean shifts because it swaps sides and reverses signs. By §2 each product expands as
\[
 [I_{-1}+(r+1)J'(n)+O(n^{-3/2})]\,
 [I_1+(s-1)J'(n)+O(n^{-3/2})].
\]
The two mean shifts cancel both linear terms, and \(J'(n)^2=O(n^{-2})\). By §3 the last two matrix rows cancel the two leading diagonal terms. Hence
\[
 S_n=I+O(n^{-3/2}),\qquad d_n=O(1/(n^2\log n)),\qquad
 R_n=I+O(n^{-3/2}).
\]
In particular \(\sum_n (R_n-I)n^{-z}\) over the specified centers converges absolutely and locally uniformly on \(\Re z>-1/2\), by comparison on compact sets with \(n^{-1-\epsilon}\). This controls the difference of two series. To prove infinitely many twins we would still need, for example, an independent proof that the partial sums of \(R_n\) are unbounded above.

If the exact diagonal is available, one may replace the last row by \(H^2\overline{D^\Delta}_{r,s}-H C^\Delta_{r,s}\). The entries change by \(O(H/n^2)\), so the system remains invertible with strictly positive weights for all sufficiently large centers by continuity. The last two equations now give zero diagonal exactly. This variant needs new inputs at each center and supplies no explicit starting index.

## 5. What the numbers say

For each retained center use the five nodes in §2 and compute \(U_m\) with both signs through \(T_m\). For \(D(m,k)\) keep the intersection of the two cutoffs. The examples use positive critical-line ordinates with a factor of two, Gaussian convolution as in §1 and binary64 arithmetic. The cutoff is within the [verified height of Platt and Trudgian](https://arxiv.org/abs/2004.09765). That result does not certify our finite arithmetic or the particular list used. For replication one can obtain the first 37,000 ordinates from the [LMFDB zeta zero catalogue](https://www.lmfdb.org/zeros/zeta/). Check both endpoints separately by trial division.

For \(600<n\le1200\) we retained 97 centers with 14 twins. For \(1200<n\le2400\) we retained 192 with 31 twins. Each row gives the sum of absolute full-score errors, the sum of absolute diagonal contributions and the sum of absolute errors after subtracting that diagonal. Dashes mark a quantity we did not measure.

| Block | Score | Full | Diagonal | After subtraction |
|---|---|---:|---:|---:|
| First | Center only, \(V_{0,0}\) | 9.88226e−4 | 5.963454 | 5.963513 |
| First | Quadratic product | 5.38e−8 | — | — |
| First | Five weights | 3.377542e−5 | 1.645523e−5 | 4.989323e−5 |
| First | With mirror | 3.410298e−5 | 2.437813e−7 | 3.397500e−5 |
| Second | Center only | 6.49475e−4 | 10.816313 | 10.816346 |
| Second | Quadratic product | 8.88e−9 | — | — |
| Second | Five weights | 1.214474e−5 | 1.202466e−5 | 2.400133e−5 |
| Second | With mirror | 1.220759e−5 | 8.732037e−8 | 1.218143e−5 |

The mirror reduced the absolute diagonal totals by factors of about 67 and 138. In both tests the full-score error **increased slightly** relative to the unreflected five weights. The quadratic product gave the smallest measured full error. These finite observations are separate from the asymptotic proof.

## 6. Context and review

- [Korevaar](https://arxiv.org/abs/0806.0934) studies boundary conditions on functions of zeta zeros equivalent to prime-pair asymptotics. [Section 9](https://arxiv.org/pdf/0806.0934#page=25) discusses a conditional route via weighted sums over gaps.
- [Keating and Smith](https://arxiv.org/abs/1903.07057) explore the connection by a formal Fourier inversion of pair correlation.
- [Lee](https://arxiv.org/abs/2610.32672) subtracts two time weights with the same diagonal in a Dirichlet polynomial argument conditional on a uniform zeta-ratios formula. The diagonal here comes from opposite phases of individual zeros. Our conclusion concerns the size of that component, without a prime-pair asymptotic.

The specific construction studied here combines shifted sinc⁴ samples, five positive weights and reflection. We welcome independent checks of the [proof and numerical experiment](diagonal-prompt.txt). See the [illustrated note](diagonal.html) and [public issue tracker](https://github.com/jiri-god/princ-prime-math-lab/issues).
