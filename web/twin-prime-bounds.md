# Twin primes, weighted counts and the missing lower bound

Princ Prime Math Lab · Technical working note for independent review

[Reading guide](https://math.princ.biz/twin-prime-search.html) · [Research narrative](twin-prime-search.md) · [Standalone Python checker](data/twin-prime-search-check.py)

**The twin prime conjecture remains open.** A positive total signal can come from products of two primes. An average over shifts can miss shift two. Even an accurate reconstruction of the twin count can leave its sign at small scales undetermined. This note gives the estimates behind those distinctions.

**Status.** The pointwise identities below are exact. The analytic bounds are our working deductions from the indicated inputs, with proof details and constants exposed for review. Where we say *unconditional*, the proposed argument uses no conjectural distribution hypothesis. This designation does not imply independent certification of our deductions or of a cited preprint. Hypotheses, formal models and open estimates are identified separately. We make no priority claim.

Run the linked file with standard Python 3.9 or later and assertions enabled. It reads no data. It checks finite identities, rational enclosures for the main numerical comparisons, and an admissible tuple. It cannot certify a sieve theorem, an asymptotic error, a limiting distribution or any positive lower bound on twin primes.

## 1. What would count as progress?

Use natural logs, $I=(X,2X]$, $L=\log X$, $\ell=\log L$, and

$$
 S=2C_2=2\prod_{p>2}\left(1-\frac1{(p-1)^2}\right),\qquad U=SX/L^2 .
$$

Letters denoting prime factors range over primes. Write $P(n)=1_{n\text{ prime}}$, $T_h=\sum_{n\in I}P(n)P(n+h)$, $T=T_2$. The right endpoint may lie beyond $2X$. The [Hardy–Littlewood prediction](https://doi.org/10.1007/BF02403921) is $T/U\to1$.

| Target | Consequence |
|---|---|
| $T>0$ in arbitrarily high blocks | Equivalent to infinitely many twins |
| $\limsup TL^K/X>0$ for any one fixed $K>2$ | Enough for infinitude, even if $T=o(U)$ |
| $\limsup T/U>0$ | A positive fraction of the predicted scale along a subsequence |
| $\liminf T/U>0$ | A positive fraction in every sufficiently large block |

We know none of these four statements. The estimates below give **sufficient tests**. Each test needs a separate argument that its threshold is reached.

## 2. A prime on the left

Here and through Section 5 every sum over $p$ uses primes $X<p\le2X$, with $m=p+2$. Let $\Lambda$ be the von Mangoldt function, $*$ Dirichlet convolution, and $Df(n)=f(n)\log n$. Other powers and products are pointwise. Define

$$
 v(m)=\frac{\Lambda(m)^2+(\Lambda*\Lambda)(m)}{\log^2m},\quad
 M_k=\sum_p v(m)^k,\quad
 B_j=\frac{D^{2j-1}\Lambda+c_j(D^{j-1}\Lambda)*(D^{j-1}\Lambda)}
                 {\log^{2j}},\qquad c_j=\frac{(2j-1)!}{(j-1)!^2}.
$$

The denominator in $B_j(m)$ is $(\log m)^{2j}$. Put $H=\sum_p B_2(m)$. In particular, $B_1=(\mu*\log^2)/\log^2$ differs from $v$ on proper prime powers.

| $m$ | $v(m)$ | $B_2(m)$ |
|---|---:|---:|
| prime | $1$ | $1$ |
| $q^a,\ a\ge2,\ z=1/a$ | $z$ | $2z-z^3$ |
| $q^a r^b,\ q\ne r$ | $2\log q\log r/\log^2 m\le1/(2ab)$ | $3abv^2$ |
| at least three distinct prime factors | $0$ | $0$ |

Indeed, two distinct bases allow exactly two ordered splits in the convolution. On a prime power use $\sum_{i=1}^{a-1} i(a-i)=(a^3-a)/6$. Thus

$$
 2M_2-M_1\le T,\qquad 0\le M_k-T\le2^{1-k}(M_1-T),
 \qquad 3M_2-H=2T-E,\quad 0\le E\ll U/L^2.                    \tag{1}
$$

The last identity cancels every product of two distinct primes. On $q^a r^b$ the error is $3(ab-1)v^2$. On $q^a$ it is $z(2-3z-z^2)>0$ for $a\ge2$. For example $m=25$ contributes $-1/8$ to $3M_2-H$, and zero to $2M_2-M_1$.

**Error accounting.** Numbers all of whose prime exponents are at least two have the form $d^2e^3$, giving $O(\sqrt X)$ possibilities. For $q^a r,\ a\ge2$, the part $q^a>\sqrt X$ costs $O(X^{3/4})$ by summing reciprocals of such powers in dyadic bands. Otherwise a two-dimensional upper sieve gives $O(X/(q^a L^2))$ choices of $r$ with $q^a r-2$ prime. In the interval of length $D=X/q^a$ sieve to $D^{1/10}$, omitting 2 and $q$. There are two forbidden classes at all other primes. The Selberg denominator is $\gg\log^2 D$ uniformly, since deleting one odd prime costs a bounded factor. The remainder is $O(D^{1/5}\log^2 D)$ with bounded weights. Use $v\le2\log q/L$ and $\sum_{q,a\ge2}(a-1)\log^2q/q^a<\infty$. This includes $9r$, which a count of squareful numbers alone would miss. For the sieve construction see [Ford, *Sieve Methods*, Theorem 4.1](https://ford126.web.illinois.edu/sieve2023.pdf#page=45).

**Total size.** The [dyadic form of Chen's theorem in Green and Tao, Theorem 6.1](https://www.numdam.org/article/JTNB_2006__18_1_147_0.pdf#page=19) gives $\gg U$ primes here with $m$ prime or two primes both exceeding $p^{3/11}$. Take the upper endpoint $\lfloor2X\rfloor$. Their weights are bounded below. Conversely the same upper sieve on $r,qr-2$ at fixed $q\le\sqrt{2X+2}$, with $\sum_{q\le y}(\log q)/q=O(\log y)$, gives $M_1\ll U$, including the ordinary twin upper bound. Hence $M_1\asymp U$ and $M_2\asymp H\asymp U$ by (1) and $B_2\ge v^2$.

**Several levels of precision.**

* A strict $3M_2>H$ certifies a twin in that block. A fixed positive margin on scale $U$ along a subsequence is exactly as strong as $\limsup T/U>0$. Since $3M_2/H-1=2T/H+O(L^{-2})$, even $\limsup L^2|3M_2/H-1|=\infty$ suffices for infinitude. It is equivalent to $\limsup L^2 T/U=\infty$. The two measurements must refer to the same block.
* For $1\le k\le L^2$, $M_k-T\ll 2^{-k}U/\sqrt k$. To see the extra saving, for $qr$ put $x=\log q/\log m\le1/2$, so $2v=1-(1-2x)^2$. Below $X^{1/4}$ keep one power of $v$ and bound the remaining powers of $2v$ by $(3/4)^{k-1}$. Above it group $q$ by $j\le L/2-\log q<j+1$, $j\ge0$, with a separate top band for $q>\sqrt X$. Each band's reciprocal sum is $O(1/L)$. The Gaussian sum $\sum_{j\ge0}\exp(-4kj^2/L^2)\ll1+L/\sqrt k$ gives the bound. Repeated factors use the previous estimates, retaining $v\le1/4$ on $q^a r$, $a\ge2$.
* Consequently $\limsup M_2/M_1\ge1/2$ would force $\limsup T/U>0$. For a sufficiently large **fixed** $j$, composites with $2v\ge1-1/j$ contribute at most $e\,2^{j-1}(M_j-T)\le M_1/2$ to $M_1$. The remaining composites lose at least $1/j$ in $1-2v$, giving $(1+1/j)T\ge 2M_2-M_1+M_1/(2j)$.
* For a criterion sensitive even to isolated pairs, take $X=2^i$, $k=\lceil\log_2(X/L^2)\rceil$. Then $M_k=T+o(1)$. Infinitude is equivalent to $\limsup_i M_{k+1}/M_k=1$. On empty blocks the ratio is at most $1/2$. On nonempty blocks it tends to one. The increasing powers concentrate on the very entries we want to detect.

### Reading one finite count from nine measurements

Write $C_0=1,\ C_1=x,\ C_{j+1}=2xC_j-C_{j-1}$ for the Chebyshev polynomials here. Then $vC_8(4v-1)/C_8(3)$ equals 1 on primes and has absolute value at most $v/665857$ on composites by the cosine identity. If $C_8(4v-1)=\sum_{j=0}^8 c_j v^j$, then
$$
 |665857 T-\sum_{j=0}^8 c_j M_{j+1}|\le M_1 .
$$
For $X=63{,}000{,}000$ the checker contains the nine supplied moment centres with absolute radii $10^{-12}$. Taking the upper endpoint for $M_1$ and adding $10^{-12}\sum|c_j|$ for input uncertainty encloses $T$ in $[247365.264813448,247366.717303386]$. The only integer is **247366**. This blind reconstruction assumes the moment intervals are correct. It checks the reading step alone. Large alternating coefficients amplify measurement errors and there is no guarantee of comparable precision on arbitrarily large blocks.

The checker also directly counts the twin boxes in the [research narrative](twin-prime-search.md) for $K\le k<K+10010$ with both $6k-1,6k+1$ prime. At $K=10010,1000000,10000000$ it gives 615, 338 and 251. It checks $\lceil(9\cdot5+6\cdot6)/4\rceil=21$ assuming the reported local lower bounds and fourfold coverage. It does not derive those local bounds from the parity clues.

## 3. What the linear averages can miss

A formal comparison inspired by the parity issue in [Bombieri, *On twin almost primes*](https://doi.org/10.4064/aa-28-2-177-193) uses squarefree factorizations with log shares $x_i>0,\ \sum_{i=1}^r x_i=1$. In units of $U$, give $r=1$ mass $1-\alpha$ and use the measure

$$
 (1+\alpha(-1)^r)\,d\nu_r,\qquad
 d\nu_r=\frac{dx_1\cdots dx_{r-1}}{r!\prod_i x_i},\quad r\ge2,\quad 0\le\alpha\le1.
$$

It can have infinite total mass. Use integrable weights or a positive lower cutoff on shares. It makes no claim to realize an alternative set of primes. For $F_j=(\mu*\log^j)/\log^j$, inclusion and exclusion give $\sum_{A\subseteq[r]}(-1)^{r-|A|}(\sum_{i\in A}x_i)^j$. In the multinomial expansion only positive exponents $b_i$ survive. Integrating $\prod x_i^{b_i-1}$ gives $\prod(b_i-1)!/(j-1)!$. Thus the mass for fixed $r$ before the parity factor is $j[z^j](-\log(1-z))^r/r!$, also valid for the atom. Summing yields $j$ for every $j\ge2$, independently of $\alpha$. For $j=1$ the value is $1-\alpha$.

Every $B_j$ integrates to 2, using $2c_j[x(1-x)]^j$ on the two-factor simplex. In contrast the powers of $v$ give

$$
 {\cal M}_k=1-\alpha+(1+\alpha)2^{k-1}\mathrm B(k,k),\qquad
 {\cal M}_2/{\cal M}_1=(2-\alpha)/3 .
$$

At $\alpha=1$ the prime atom vanishes, $3{\cal M}_2=2$, and ${\cal M}_{k+1}/{\cal M}_k=k/(2k+1)$. A conditional hypothesis $H\sim M_1\sim2U$ in the actual **left-prime** orientation would turn $\limsup M_2/M_1>1/3$ into a sufficient criterion. We do not assume those asymptotics. On the finer scale $1/L$ even replacing $H$ by $M_1+o(U)$ can swamp the difference.

## 4. Keeping neighbours with no small prime divisor

Let $P^-$ denote the least prime factor. Keep $p$ if $P^-(p+2)>X^{1/4}$. Write $Q$ for the number kept and $G$ for the sum of their $v$'s. The working bounds derived below are

$$
 \liminf G/Q>0.20444707,\qquad
 \liminf M_1/U>0.21928,\qquad \liminf M_2/U>0.08223,                 \tag{2}
$$
$$
 G/Q\le 0.497025622+0.474457\,T/U+o(1).                            \tag{3}
$$

The first denominator counts survivors of a one-sided sieve. The scale $U$ refers to the whole block. The following comparison uses the formal model in Section 3 with all shares greater than $1/4$. Counts and $G$ are in units of $U$. Write $I_3=\int_{1/4}^{1/3}\log((1-2t)/t)\,dt/[t(1-t)]$.

| Model | Twins | Two factors | Three factors | $G/U$ | $G/Q$ |
|---|---:|---:|---:|---:|---:|
| $\alpha=0$ | 1 | $\log3$ | $I_3$ | $3/2$ | 0.667904 |
| $\alpha=1$ | 0 | $2\log3$ | 0 | 1 | 0.455120 |

For ordered shares from smallest to largest, the ordering cancels $r!$. Integrating the second of three shares from $t$ to $(1-t)/2$ gives $I_3$. Three distinct factors contribute to the denominator only. The model without twins clears the lower bound. It also clears the corresponding lower estimates $0.21928(3/8)^{k-1}$ for all fixed moments, by checking $k=1,2$ and then using $k/(2k+1)>3/8$ for $k\ge2$.

### 4.1. A common upper bound for products of primes

In a fixed log interval $u<\log q/L\le v\le1/2$, with fixed $u>0$, count $m=qr\in(X+2,2X+2]$, $q\le r$. Before imposing primality of $m-2$ the count divided by $X/L$ tends to $\int_u^v dt/[t(1-t)]$. For $m=qrs,\ q\le r\le s,\ v\le1/3$, insert $\log((1-2t)/t)$ in the integrand. This follows by the prime number theorem on the last factor and partial summation on the others, with the three-factor inner integral as above. The $q>\sqrt X$ end for pairs and $q>X^{1/3}$ end for triples cost $O(X/L^2)$ and $O(X/L^3)$ respectively *before sieving*. In the former case use either the thinner $O(1/L)$ log band in the upper sieve below or Section 2's bound at each $q$ to obtain $o(U)$ after sieving.

For a **single direction** $m-2$ the baseline upper coefficient multiplying the normalized integral is 4. Here are details of the distribution step, also used later for fixed boxes of $k$ prime factors above $X^\eta$ with fixed $\eta>0$. For boxes count ordered tuples with multiplicity at most $k!$. Take $D=\sqrt X/L^{50}$. Summed over odd moduli $d\le D$, the maximal discrepancy in reduced classes from count divided by $\varphi(d)$ is $O_{k,\eta}(X/L^{40})$.

* Nonunits in the principal character cost $\ll XL\sum_{p>X^\eta}p^{-2}$ since $\sum_{p\mid d,\ d\le D}1/\varphi(d)\ll L/(p-1)$ for fixed prime $p$. For $d=fc$ with primitive conductor $f>1$, keep both coprimality indicators against $c$ after splitting one prime from the rest.
* For $f\le L^{50}$ fix the other factors. The first prime lies in an interval. Siegel–Walfisz on both endpoints, deleting the bounded number of primes above $X^\eta$ dividing $c$, costs $O(X/(rL^{100})+1)$ for remaining product $r\le 3X^{1-\eta}$, after allowing for the passage from classes to a character.
* For larger conductors split the prime and remaining product into dyadic lengths $A,B$, $AB\asymp X$, and $f\asymp Z$. The product interval and an ordering cut comparing the first prime to the least remaining factor separate at cost $O(L^2)$ by finite Fourier expansion. For the product use floors of $X^2\log n$ against log half-integer endpoints, with gap $\gg X$ before rounding. For order use the integer difference. On a cycle exceeding twice the range an interval indicator has Fourier coefficient sum $O(L)$ in absolute value. Cauchy and the multiplicative large sieve with weight $1/\varphi(f)$ give before separation
$$
 \ll_k \frac{\sqrt{AB}}Z\sqrt{(A+Z^2)(B+Z^2)}
 \ll_k X/Z+X^{1-\eta/2}+Z\sqrt X .
$$
There are $O(L^2)$ dyadic triples per $c$ and $\sum_c1/\varphi(c)\ll L$. These estimates also handle endpoint restrictions on the factors.

Sieve $m-2$ at odd primes to $\sqrt D$. The local density is $1/(p-1)$ and the Selberg denominator is $\log(\sqrt D)/S+O(1)$, by factoring out $\zeta(1+s)$ from the sum with local factors $1+p^{-s}/(p-2)$ over odd primes. Cauchy absorbs $3^{\omega(d)}$ in the squared weights since the individual discrepancies are $O_k(X/\varphi(d))$ and $\sum_{d\le D}\mu^2(d)9^{\omega(d)}/\varphi(d)\ll L^9$. This gives $4+o(1)$.

In particular $\limsup(M_1-T)/U\le 4$. For $X^\eta<q\le\sqrt X$, multiply the density by $2t(1-t)$ on a fine fixed partition. The small-prime range costs $O(\eta U)$ by Section 2. Let $X$ tend to infinity before refining the mesh and taking $\eta\downarrow0$. The next subsection's coefficient $7/2$ on $2/7<t\le1/3$ alone improves 4 to $4-(4-7/2)2(1/3-2/7)=83/21$. A coefficient 2 for the whole interval would require a stronger input in this particular sieve calculation.

### 4.2. Distribution inputs for the stronger coefficients

The stronger estimates use the following two applications of the linear sieve. We give details because the second application changes the roles of the prime and the factor being counted. Both use a *signed sum of errors with specified weights*. A bound for arbitrary coefficients of the same support would be much stronger.

For odd primes the sieve product is $V(z)=\prod_{2<p<z}(1-1/(p-1))\sim S e^{-\gamma}/\log z$, with Euler's constant $\gamma$. Mertens' estimate gives the dimension-one condition. At level $D$ and $2\le s=\log D/\log z\le3$, [Wu, Lemma 2.2, (2.4) and (2.6)](https://www.impan.pl/shop/publication/transaction/download/product/82961#page=6) gives the upper multiplier $2e^\gamma/s$, with error $O(\delta+\delta^{-8}(\log D)^{-1/3})$ and a bounded number for fixed $\delta>0$ of remainders with well-factorable weights of order one. Send $X$ to infinity first. A level $X^\theta$ therefore costs $(2/\theta)S/L$ per input in the limit.

Here is the bilinear input used for the remainders. Write
$\Delta_d(n)=[n\equiv-2\bmod d]-[(n,d)=1]/\varphi(d)$.
Use [Pascadi, Definition 4.3 and Proposition 4.4, (4.15)](https://arxiv.org/pdf/2505.00653#page=20) for $nm\asymp X$, $n\asymp N$, with bounded separated coefficients on $n,m,q_1,q_2,q_3$ and odd modulus $q_1q_2q_3$. The coefficient on $n$ must satisfy the stated Siegel–Walfisz condition and be supported on integers free of prime factors below $Z=X^{1/\ell^3}$. For dyadic sizes $Q_i$ use

$$
 Q_1\le NX^{-\epsilon'},\qquad N^2Q_2Q_3^2\le X^{1-15\epsilon'},
 \qquad N^2Q_2^5Q_3^2\le X^{2-40\epsilon'} .                 \tag{4}
$$

The resulting sum of $\Delta_{q_1q_2q_3}(nm)$ saves arbitrary fixed powers of $L$. The choice $q_3=1$ denotes a unit factor.

**Products in a log band.** For pairs and triples separately as in Section 4.1, with $1/4\le u<v\le1/3$, all factors above $X^{1/4}$, take
$$
 \theta=(2+3u)/5,\qquad D=X^{\theta-\epsilon},\quad z=X^{1/4}.
$$
The sieve moduli divide the product of odd primes below $z$, so the units in the main term are automatic. The first prime is in a cell $(N,N']$ with $N'/N\le1+L^{-6}$. Take the remaining product in $((X+2)/N,(2X+2)/N']$ with smallest prime at least $N'$. Ordering within this product is internal to its coefficient. The discarded product edges and ordering ties cost $O(XL^{-5}+X^{3/4})$ even by counting integers. For each first prime $r$ bound these edges by $O(XL^{-6}/r+1+(1+rL^{-6})X/r^2)$. The coefficient on the first prime satisfies Siegel–Walfisz by differencing endpoints at scale $N$, with extra divisors of an auxiliary modulus removed. Large logarithmic moduli use the trivial bound for a single class and $1/\varphi(d)\ll d^{-1/2}$.

Factor the sieve weight at lengths $NX^{-\epsilon/10}$ and $D X^{\epsilon/10}/N$, with third factor one. In (4) the last two exponents are bounded by $1/3+\theta-0.9\epsilon$ and $5\theta-3u-4.5\epsilon=2-4.5\epsilon$, up to constants from dyadic grouping. Take $\epsilon'=\epsilon/100$. The squarefree restriction needs the separation explained below. The limiting **upper coefficient is $2/\theta$**, at most $40/11$ throughout and at most $7/2$ above $2/7$.

**Cost of a least factor.** For $1/7<a<b<2/7$ the proposed upper cost in units of $U$ of losing primes with $X^a<P^-(p+2)\le X^b$ is
$$
 \int_a^b \frac{2\,dt}{t(\vartheta(t)-t)},\qquad
 \vartheta(t)=\min((1+t)/2,1-3t/2).                           \tag{5}
$$
Partition into small fixed bands $(u,v]$. Let $h=\min_{[u,v]}\vartheta-4\delta$, $D'=X^{h-v-2\delta}$, $z=\min(X^u,\sqrt{D'})$. Since $2t<\vartheta(t)<4t$, a fine enough partition and small $\delta$ give $2\le\log D'/\log z\le3$. Sieve the multiset $(p+2)/r$ for primes $r\mid p+2$ in the band. It includes every case of interest. For $d\le D'$ made of primes below $z$ the main term is $(\pi(2X)-\pi(X))\sum_r1/(r-1)$ divided by $\varphi(d)$. The errors use $\Delta_{rd}(p)$. In each remainder the modulus weight is bounded by one since $r$ is its unique largest prime divisor. Mertens and the sieve multiplier give (5) after taking the mesh and $\delta$ to zero.

To justify the error estimate, restrict the prime variable to $P^-\ge Z$, replace its indicator by $\Lambda$ using partial summation, and put $M_0=\mu 1_{[1,(2X)^{1/3}]}$. On integers up to $2X$ the Heath-Brown identity is
$$
 \Lambda=\sum_{j=1}^3(-1)^{j+1}\binom3j M_0^{*j}*{\bf1}^{*(j-1)}*\log.
$$
It follows from $(\delta_1-{\bf1}*M_0)^{*3}=0$ there. Require all variables to have $P^-\ge Z$.

* For a variable of dyadic length $X^{2\delta}\le N\le X^{1/3+\delta}$, set $B_1=NX^{-\delta}, B_2=X^{h-\delta}/N, R=X^v$. If $R\le B_2$, split the weight at $B_1,B_2/R$ and put $q_2=r$. If $R>B_2$, split at $B_1/R,B_2$ and adjoin $r$ to the first factor. Here $B_1>R$ by $B_1B_2>R^2$. The last left side of (4) is $\ll X^{2h-2\delta+3v}$ in both cases. The middle one is $\ll X^{2h-2\delta-v}$ or $\ll NX^{h-\delta}$. Use $2h\le\min(1+v,2-3v)-8\delta,\ h\le5/8$ and $\epsilon'=\delta/100$.
* On the medium variable $1,\mu,\log/\log(2X)$ with the roughness restriction satisfy Siegel–Walfisz on subintervals. Split off a largest prime above $Z$, discard its repetitions at cost $O(N/Z)$ and apply prime Siegel–Walfisz to the resulting interval for each remaining product. The reciprocal sum costs $O(L)$, extra coprimality with $d_0$ costs $O(N\tau(d_0)/Z)$. Large logarithmic moduli again use the trivial bound.
* Without a medium variable all Möbius variables are short. There are one or two lengths above $X^{1/3+\delta}$. For one, fix the short product $k\ll X^{10\delta}$ and apply [Maynard, Lemma 5.4](https://arxiv.org/pdf/2006.07088#page=7) on length $\asymp X/k\gg rd X^\delta$, with partial summation as needed. Nonunits in the rough average cost $O((X/k)L/(Z\varphi(rd)))$. For two, the short product has length $M\ll X^{8\delta}$. Use [Maynard, Proposition 5.2 and Section 7](https://arxiv.org/pdf/2006.07088#page=7) with the original bounded modulus weight, since $rd\le X^{5/8}<(X/M)^{2/3-3\delta}$, both long lengths exceed $X^{3\delta}$ and there is at most one logarithmic weight.

**Separating the coefficients in both applications.** Restrict each factor of a well-factorable weight separately to divisors of the sieving product. Impose coprimality between them by $\sum_{l\mid d_1,d_2}\mu(l)$. For fixed $l$ the weights separate. For $l>L^H$, the modulus $q$ is a multiple of $l^2$. Before divisor weights the cost is $O(XL^{2-H})$, since $\sum_{n\in I}|\Delta_q(n)|\ll X/\varphi(q)$. Cauchy absorbs any fixed divisor powers with a loss of fixed log powers by this bound and $\sum_{q\le X^{5/8}}|\Delta_q(n)|\ll\tau(n+2)+L$. These follow by counting multiples, and the moment bounds follow from $\tau(n)^j\le\tau_{2^j}(n)$. They also justify discarding higher prime powers in the prime variable, truncating grouped coefficients at $L^B$, and separating product endpoints into rectangles of relative mesh $L^{-B}$ by bounding the omitted strips of length $O(XL^{-B})$. Choose $B,H$ sufficiently large before requesting log savings in (4). This costs only fixed log powers. This argument uses well-factorability twice in different length ranges. It does not assert that restriction to squarefree moduli preserves well-factorability.

### 4.3. Lower bounds, with the input dependencies separated

For $1/7\le a<2/7$, the lower linear sieve on $p+2$ to $X^a$ gives a lower limit in units of $U$ of at least $(7/2)\log((4/7-a)/a)$. Use [Iwaniec, Theorem 4](https://matwbn.icm.edu.pl/ksiazki/aa/aa37/aa37127.pdf#page=3) with [Bombieri–Friedlander–Iwaniec, Theorem 10](https://doi.org/10.1007/BF02399204) for the well-factorable terms at level $X^\theta$, $\theta<4/7$, fixed residue $-2$, odd moduli. See also [Wu's distribution lemma](https://arxiv.org/pdf/0705.1652#page=8). Difference the two endpoints with fixed slack in the level. With $2<s=\theta/a<4$ use $2e^\gamma\log(s-1)/s$ and then let $\theta\uparrow4/7$. Endpoint divisibility by one prime of size $X^a$ costs $o(U)$.

Using only this step at $1/4$ and Section 4.1 gives $\liminf M_1/U\ge (3/8)((7/2)\log(9/7)-4I_3)>0.10901$. To see the stronger version, start at $1/7+\epsilon$, subtract (5) up to $1/4$, and take $\epsilon\downarrow0$ after the block limit. Evaluating the integral up to $1/4$ gives a cost $4\log2$. Hence
$$
 \liminf Q/U\ge B=(7/2)\log3-4\log2>1.0725542880.
$$
At the exact quarter cutoff, four factors including multiplicities must all be at most $3X^{1/4}$, so they cost $O(X/L^4)$. Five cannot occur. Repetitions cost $O(X^{3/4})$ by counting square divisors. Removing triples alone costs at most $(40/11)I_3$ in the limit by Section 4.2. The remaining primes and pairs have $v\ge3/8-O(1/L)$. This gives $M_1/U>0.20145$ eventually.

For the refinement in (2), split $[1/4,1/3]$ into 2016 equal cells $(u,v]$. In cell $i$ the pair and triple upper costs are respectively
$$
 P_i=\frac{10(v-u)}{(2+3u)u(1-u)},\qquad C_i=P_i\log((1-2u)/u)
$$
by decreasing densities. Bound their combined cost by $D_i=P_i+C_i$, taking the minimum with $2(v-u)/(v(1-5v/2))$ when $v\le2/7$ by (5). For the exact endpoint $2/7$, first stop short by a fixed small amount, use the product bound on the last strip and then let its width vanish. Write $v_0=1/4$ and $v_i$ for successive right endpoints, $w(t)=2t(1-t)$, $E_i=\sum_{j\le i}D_j+\sum_{j>i}C_j$. After removing all triples and the pairs through $v_i$, at least $Q-(E_i+o(1))U$ primes or brighter pairs remain. Summing increments on nested sets gives
$$
 \liminf G/Q\ge w(v_0)(1-E_0/B)_+
   +\sum_{i=1}^{2016}(w(v_i)-w(v_{i-1}))(1-E_i/B)_+>0.20444707.
$$
The checker uses upward rounding of costs and the series for $I_3=2\int_0^{1/3}\operatorname{atanh}(x)/(1-x)\,dx$. The displayed lower expression uses only primes and pairs. Multiplying by $B$, then by $3/8$ for each additional moment, proves (2) and the higher-moment comparisons above.

### 4.4. What a high average would force

For fixed $0<t<1/3$, a composite with $2v>1-t^2$ must be $qr$ with $X^{(1-t)/2}<q\le r$, squares allowed. The one-direction coefficient 4 in Section 4.1 bounds its count in units of $U$ by $8\operatorname{atanh}t+o(1)$. For any fixed $s<1/3$ put $w_*=(1-s^2)/2$. Credit everyone $w_*$, then only positive excesses. Integrating the upper count against $t\,dt$ from 0 to $s$ gives
$$
 G\le w_* Q+(1-w_*)T+4U[s-(1-s^2)\operatorname{atanh}s]+o(U).
$$
Use upper Riemann sums first, taking the block limit before refining. For **any** $0<b\le B$, choose $s=\tanh(b/8)$ and use $Q/U\ge b-o(1)$. This gives
$$
 G/Q\le 4s/b+(1+s^2)T/(2bU)+o(1).
$$
The checker uses a rational lower endpoint $b$ for $B$ and an upper bound for $\exp(b/4)$. This proves the numerical comparison (3) subject to the indicated inputs. **Strictly** exceeding $0.497025622$ in the upper limit forces $\limsup T/U>0$. The lower expression is far below the required threshold.

For $T=0$ the two constraints of total mass at least $B$ and upper tail $8\operatorname{atanh}t$ alone allow equality in the unrounded bound. Take mass $8\,dt/(1-t^2)$ for $0<t<\tanh(B/8)$, at brightness $(1-t^2)/2$. It has mass $B$ and signal $4\tanh(B/8)$. This is an extremum in that relaxation only.

## 5. Counting two survivors through scores supported on composites

Use **all integers** $n\in I$ in this section. Put $P_Y(v)=[P^-(v)>Y]$, $N(Y)=\sum_{n\in I}P_Y(n)P_Y(n+2)$, $J(Y)=N(Y)-T$. The three cutoffs in order are $Y_0=X^{1/7},\ Y_1=X^{0.4999},\ Y_*=\sqrt X/(L^2\ell^2)$. Use matching subscripts on $N,J,D$.

Let $\nu(v)=\#\{p\le Y:p\mid v\}$, counting distinct primes. Define
$$
 A=\nu-1,\quad R(v)=9[v\equiv15\bmod30]+[v\equiv12\bmod30],\quad
 W=A_++R=A+P_Y+R,\qquad
 D(Y)=\sum_{n\in I}W(n)(W(n+2)-W(n+1)).
$$
When $Y\ge5,\ Y^2<X$, every nonzero score requires at least two distinct small prime factors, with product less than the argument. In particular these scores vanish at primes and at every product of two primes. Inclusion and exclusion give $A_+$ as the sum of $\mu(d)$ over squarefree divisors made of at least two distinct small primes.

### 5.1. Background cancellation and precision

Expand the two shifts. The $P_Y P_Y$ term gives $N(Y)$ because two consecutive integers cannot both avoid 2. In $AA$, different prime moduli cancel by the Chinese remainder theorem and only the modulus 2 contributes to the main term. The two corrected classes never meet at these shifts. In the mixed terms with $P_Y$, odd moduli compare reduced classes and 2 contributes $-2\sum P_Y$. Counting residues modulo 30 gives the two cancellations
$$
 1/2+(-18+3)/30=0,\qquad -2+(18-2)/8=0 .
$$
The remaining terms are endpoint errors and distribution errors of $P_Y$. We obtain the working estimates $D_i=N_i+o(U)$ for $i=0,1$ and $D_*=N_*+O(X/L^3)$.

For fixed powers below $1/2$, split the survivors by number of prime factors. There are boundedly many. Single primes use Bombieri–Vinogradov. For the other products Section 4.1 applies with an ordering cut on the first factor and the other factors already ordered. The shift of an interval by two costs $O(1)$ per modulus and the floor errors total $O(1+Y^2)$.

Here are details on the log budget for $Y_*$, where ordinary power savings in the length are unavailable.

1. Smooth the block **before expansion**, using transitions of relative width $L^{-8}$ and bounded variation. Reverting to the original block costs $O((1+XL^{-8})L^2)$. Translating the weight by one or two costs $O(L)$ against the mixed terms. It suffices to bound the sum, over prime moduli $5<q\le Y_*$ and 30, of the average absolute nonprincipal character sums of the weighted $P_{Y_*}$ by $O(X/L^3)$.
2. Survivors are primes and balanced semiprimes. Small moduli through $L^{12}$ use Siegel–Walfisz on primes, fixing one factor for products. Replacing prime indicators by $\Lambda/\log$ and unordered pairs by half the ordered count introduces prime powers and squares. There are $O(\sqrt X/L)$ such entries and $O(Y_*/L)$ moduli. This fits the budget even by absolute values. For products use prime factors directly, so their two cutoffs separate.
3. For $\Lambda$ put $V=X^{1/20}$, $\xi(d)=\mu(d)(\log^+(V^2/d)-\log^+(V/d))/\log V$, $b={\bf1}*\xi$. Exactly
$$
 \Lambda=\xi*\log-b*\Lambda_{\le V}+(\delta_1-b)*\Lambda_{>V}.
$$
In the short terms use Pólya–Vinogradov on the free variable. A bound $O(X^{3/20}Y_*^{3/2}L^{O(1)})$ suffices. In the last term both lengths exceed $V$. On dyadic length $M\ge V/2$ the first factor has squared norm $O(M/L)$ by [Graham's estimate as stated in Sedunova, Lemma 1.6](https://www.numdam.org/item/10.5802/jtnb.1098.pdf#page=6). If the upper endpoint is between $V$ and $V^2$, replace $V^2$ by that endpoint in the numerator on divisors of each $m>1$, since $\sum_{d\mid m}\mu(d)=0$, retaining the original denominator. The other squared norm is $O(NL)$ for length $N$.
4. Keep only dyadic rectangles with $MN\asymp X$, $O(L)$ pairs. Mellin separation costs $O(\ell/L)$ for the smoothed weight divided by $\log n$, by integrating the minimum of $1,|\tau|^{-1},L^8|\tau|^{-2}$ with factor $1/L$ after two integrations by parts. For prime pairs the cost $O(\ell)$ is offset by the smaller norm product $O(\sqrt X/L)$. At modulus length $R$, Cauchy and the large sieve give $O(X/R+X/\sqrt M+X/\sqrt N+R\sqrt X)$ before separation. At $R\ge X^{0.49}$ both lengths are at most $X^{0.951}$, so [the prime-modulus estimate of Wolke in Baier, (5) and Section 3](https://arxiv.org/pdf/math/0508417#page=3) replaces $R^2$ on **each** side by $O(R^2\ell/L)$ after padding to a fixed power strictly between $R^{1.95}$ and $R^2$. This saves $\ell/L$ once after Cauchy. Summing geometrically leaves $O(\ell\,Y_*\sqrt X\,\ell/L)=O(X/L^3)$ from this upper end. The $X/R$ terms start above $L^{12}$ and all remaining losses fit with room.

### 5.2. A lower bound at the loose cutoff

We obtain $\liminf N_0/U>14.089$ from a least-factor decomposition and the Selberg upper sieve. For the basic identities see [Ford, Lemma 3.8 and Theorem 4.1](https://ford126.web.illinois.edu/sieve2023.pdf#page=41). Set $g(2)=1/2,\ g(p)=2/p$ for odd primes, $h(p)=g(p)/(1-g(p))$, extended multiplicatively on squarefree arguments. Let $V_{<p}=\prod_{q<p}(1-g(q))$, $C=e^{-2\gamma}$. Then $V_{\le z}\sim SC/\log^2z$.

Subtract, for each $p\le Y_0$, numbers with $p$ the smallest factor of $n(n+2)$. Sieve the corresponding residue classes against primes below $p$. With $R_p=\sqrt{X/p}/L^5$, the upper cost is $Xg(p)/G_p+O(R_p^2 L^2)$, where $G_p=\sum h(d)$ over squarefree $d\le R_p$ with all factors below $p$. The error follows by bounding the sieve weights by 1 and counting at most $2\cdot 2^{\omega(d)+\omega(e)}$ classes per pair of divisors. The sum of errors is $o(U)$.

Use auxiliary independent Bernoulli variables $B_q$ of means $g(q)$. The distribution function $F_p$ of $Z_p=\sum_{q<p}B_q\log q/\log p$ satisfies $F_p(\log R_p/\log p)=V_{<p}G_p$ exactly. This independence is a device for evaluating a denominator. For bounded $s\ge0$, inclusion and exclusion on primes above or equal to $p$ gives the continuous limit
$$
 F(s)=\frac C2\sum_{j\le s}\frac{(-2)^j}{j!}
   \int_{u_i\ge1}(s-\textstyle\sum u_i)_+^2\prod_i du_i/u_i.
$$
Indeed $\sum_{d\le y}\mu^2(d)h(d)=\log^2 y/(2S)+O(\log(2y))$ by factoring out $\zeta(1+w)^2$ in the Dirichlet series. Repeated extracted primes or extra occurrences in the cofactor cost $O_s(1/p)$ after normalization. Apply Mertens to the remaining finite sum. Convergence on compacts is uniform by monotonicity. The bound $\sup_p\mathbb E e^{Z_p}<\infty$ follows from $\sum_{q<p}g(q)\log q=O(\log p)$. Thus the limit $Z$ has mean 2 and variance 1 by the corresponding prime sums.

Telescope the ideal survival product. With $t=\log p/\log Y_0$ the excess cost divided by $U$ tends to $98C\int_0^1 (1/F((7/t-1)/2)-1)\,dt/t^3$. Near zero the exponential moment bounds dyadic tails by $O(t^{-2} e^{-2/t})$ since $\log R_p/\log p\ge2/t$. Replace the denominator $F$ by $F(3)$ in $(1-F)/F$, then integrate for $t>7/(2Z+1)$. This yields
$$
 \liminf N_0/U\ge49C-\frac C{F(3)}\mathbb E[((2Z+1)^2-49)_+].
$$
In the double integral at $s=3$ use $1/(uv)\ge1-(u+v-2)$ to obtain $F(3)/C\ge25/2-9\log3+1/20>2.66$. Bounding that integral from above by $(s-2)_+^4/12$ gives
$$
 \mathbb E[((2Z+1)^2-49)_+]=-20+\int_0^3(8s+4)F(s)\,ds
 \le -20+C(2631/9-198\log3)<-20+74.85C .
$$
The checker uses $C>0.315$ via $\gamma<H_{10}-\log10-1/20+1/1200$ with harmonic number $H_{10}$. Substitution gives the stated lower bound.

### 5.3. Two sufficient ratios

For $Y_1,Y_*$, a composite survivor is $qr$ with $Y<q\le r$. Count these products with either $m-2$ or $m+2$ also surviving. The union bound may count the same false pair twice. Before the sieve the respective product counts are
$$
 (1+o(1))\frac X L\log(5001/4999),\qquad (8+o(1))X\ell/L^2 .
$$
For the latter integrate $dt/[t(1-t)]$ from $1/2-(2\ell+2\log\ell)/L$ to $1/2$ with additive $O(X/L^2)$ endpoint cost, by the prime number theorem with log savings. Use the same short rectangles as in Section 4.2 with mesh $L^{-6}$ to control the order and product endpoints.

In one direction Section 4.1 costs coefficient 4. For balanced products, take instead $\theta<\theta_0=(4+5\cdot0.4999)/12=0.541625$ close to the limit. Sieve at level $X^\theta$ to $X^{1/4}$ using the same two-factor separation as in Section 4.2. Now use [Maynard, Proposition 8.2](https://arxiv.org/pdf/2006.06572v2#page=17). For first prime length $N$, split at $Q=NX^{-\xi}$, $R=X^\theta/Q$. The conditions $Q X^\epsilon<N<X^{1-6\epsilon}/Q,\ R^{12}Q^7<X^{4-19\epsilon}$ follow by choosing $\xi$ sufficiently small relative to $\theta_0-\theta$, then $\epsilon$ sufficiently small relative to $\xi$, since $N\ll\sqrt X$ and $R^{12}Q^7\le X^{12\theta-5\cdot0.4999+5\xi}$. The separated prime coefficient satisfies the same roughness and progression conditions. This gives
$$
 \limsup J_1/U\le(4/\theta_0)\log(5001/4999),\qquad
 \limsup LJ_*/(\ell U)\le32/\theta_0 .
$$
The following **open lower estimates**, each separately sufficient, can also use $D$ in place of $N$ in both numerator and denominator by Section 5.1.
$$
 \limsup N_1/N_0\ge1/4760\quad\Longrightarrow\quad\limsup T/U>0,
$$
$$
 \limsup (L/\ell)N_*/N_0\ge21/5\quad\Longrightarrow\quad\limsup LT/(\ell U)>0 .
$$
Equality at these proposed thresholds suffices because $14.08/4760>(4/\theta_0)\log(5001/4999)$ and $14.08(21/5)>32/\theta_0$. Use a subsequence approaching the upper limit from below. The moving-cutoff conclusion allows $T=o(U)$. With coefficient 4 alone one may use $1/4400$ for the fixed cutoff since $14.089/4400>8\log(5001/4999)$. Another conditional comparison would use [Li, Theorem 1.3](https://arxiv.org/pdf/2611.29075v2#page=5) for the distribution input. We do not rely on that preprint for the two displayed tests.

**Circularity checks.** Removing all surviving semiprimes by name already identifies the primes. Softening the cutoff also retains information. For example, keep 2, 3 and 5 compulsory, omit each other small prime independently with probability $u$ and average the score before correlating. For shifts 1 and 2 the omitted primes cannot be shared. The corresponding survivor term is $\sum_{(n(n+2),30)=1}u^{\nu(n)+\nu(n+2)}$ over $I$. Twins enter this polynomial with weight one at every $u$. Extrapolating it to zero reconstructs a count and supplies no independent lower bound.

## 6. The signed divisor alternative

This time use $\mathcal M=\{X<m\le2X:m-2\text{ prime}\}$. The number $\Pi$ of primes in it is $T+O(1)$. For either $\sigma=\mu$ or $\sigma=\lambda=(-1)^\Omega$, [Shmalo, (5)](https://zenodo.org/records/25222068/files/a-central-divisor-estimate-and-a-criterion-for-twin-primes.pdf#page=2) considers an input of the form
$$
 \sum_{\substack{d\le X^\theta\\d\ {\rm odd,\ squarefree}}}
 \left|\sum_{m\in\mathcal M,\ d\mid m}\sigma(m)\right|=o(U).           \tag{6}
$$
Here the cutoff applies to a whole divisor. The preceding section cuts off individual prime factors. On an already sifted set with all factors above $X^{1/2-\epsilon}$, $\epsilon<1/6$, the Liouville test $(1-\lambda)/2$ is exactly primality for large $X$. Moving a sign condition onto that set risks restating the target.

Take $g$ odd about $1/2$, supported inside $(0,1)$, equal to $1/2-t$ when $|t-1/2|\le h$, with two square-integrable derivatives. Write $F(t)=(1/2-t-g(t))[t<1/2]$, and
$$
 M_{\sigma,F}=\frac{L^2}X\sum_{m\in\mathcal M}\sigma(m)\sum_{d\mid m}\mu(d)F(\log d/L).
$$
Our working comparison, inspired by [Aquila, Section 9.2](https://hexagonmath.org/pdf/2612.00985v1#page=28), is
$$
 \limsup|\Pi/U-1+M_{\sigma,F}/S|\le2V(g),\qquad
 V(g)=\sum_{r\ge1}\int\left|\sum_{J\subseteq[r]}(-1)^{|J|}g(\sum_{i\in J}x_i)\right|d\nu_r .
$$
Use the simplex measure of Section 3 with unit atom. The unsigned term comes from Bombieri–Vinogradov below the half level and the first-order zero at $s=0$ of $\prod_{p>2}(1-p^{-s}/(p-1))$, of derivative $S$. The prime term of $(1-\sigma)\sum\mu(d)F$ equals one. On squarefree composites of odd length, complementing subsets replaces twice the alternating sum for $F$ by the negative alternating sum for $g$. The even lengths vanish. In the limiting integral mark two distinct factors using $x(1-x)=\sum_{i\in J,j\notin J}x_i x_j$ at $x=\sum_{i\in J}x_i$. This removes two denominators. In the signed integral complementing the **remaining** variables and integrating the first marked variable over its range gives cancellation for odd length at least three. Thus each sign costs half the absolute integral. The factor 4 comes from the one-direction upper sieve.

**Status of this calculation.** The comparison needs uniform control as the smallest factor tends to zero, including repeated prime factors, before passing from fixed boxes to the infinite simplex. A finite-dimensional calculation by itself cannot justify that passage. The following explicit proposal also needs independent checking of the Fourier and integral bounds. For $\epsilon=10^{-12}$, put $r=10\epsilon/9$. Smooth an odd profile equal to $x$ on $[0,1]$, to $(1-u)^2(1+22u)$ at $x=1+20u,\ 0\le u\le1$, and zero beyond, by an even smooth probability density on $[-0.1,0.1]$. For the resulting profile $b$, take $g(t)=r b((1/2-t)/r)$. Our proposed bound for the left side is $10r^{3/2-\sqrt2}<0.95$. The checker verifies only the last numerical inequality. If this comparison holds, (6) at $1/2-10^{-12}$ gives $\liminf\Pi/U>1/20$ since $M_{\sigma,F}=o(1)$. A direct one-sided bound $\limsup M_{\sigma,F}/S<1-2V(g)$ would already suffice for a positive lower limit given the general comparison. The unproved arithmetic cancellation remains the central obstacle.

## 7. Removing the background in counts of factor pairs

Use $b(v)=\#\{2\le d\le e:de=v\}$ and $G_0(v)=(b(v)-1)_+$. For $v>1$ this equals $\tau(v)/2-2+P(v)+[v\text{ square}]/2$. Thus one can count factorizations on composites and still recover a prime correlation. There are three levels of this observation.

**Fixed shifts.** Write $C_h=\sum_{n\in I}G_0(n)G_0(n+h)$. For fixed positive $h$ the expansion gives $T_h$ plus six background functions of $h$, with coefficients depending on $X$, up to $O_{A,h}(X/L^A)$ for every fixed $A$. The functions are
$$
 1,\quad \sum_{d\mid h}(\log d)^j/d\ (j=0,1,2),\quad K_0(h),\quad K'_0(h),
 \qquad K_s(h)=\prod_{p\mid h}(1-p^{-1-s})\prod_{p\nmid h}(1+p^{-1-s}/(p-1)).
$$
The three divisor sums come from [Motohashi, Theorem 1](https://www.numdam.org/article/ASENS_1994_4_27_5_529_0.pdf#page=4). The last two come from [Assing, Blomer and Li, Theorem 1.1](https://arxiv.org/pdf/2005.13915#page=2) for both signs of the shift, removing $\log n$ by partial summation. Shifting endpoints by fixed $h$ costs $X^{o(1)}$ and square terms cost $X^{1/2+o(1)}$. One may cancel the background at any fixed even shift by adding a linear combination of shifts $1,3,9,27,81,5$, all with zero prime correlation. To solve for the coefficients first divide $K_s(h)$ by $K_s(1)$. Its value and derivative at zero depend only on the radical. Differences between successive powers from 3 to 81 isolate the three divisor rows by a Vandermonde matrix. The remaining three rows at $1,3,5$ are independent since the derivative divided by the change from the value at 1 differs at 3 and 5.

**Five scales.** Inserting $\log n$ into $C_2$ here and dividing by $X$ yields the log-weighted twin count divided by $X$ plus a cubic polynomial in $L$ with the same arbitrary log savings. A fourth forward difference in $i=\log_2 X$ cancels the polynomial. If $u_i$ is the normalized log-weighted twin count, $u_i=O(1/i)$. Under Hardy–Littlewood, $u_i\sim S/(i\log2)$. This forces $\limsup i^5\Delta^4 u_i\ge24S/\log2$ without a termwise asymptotic for the differences. Indeed compare with $c/i$ for any smaller positive $c$. An eventual upper bound $\Delta^4(u_i-c/i)\le0$ would imply $u_i\le c/i$ by four successive summations from infinity, since every lower difference tends to zero. A positive upper limit on that scaled difference of the measured signal would suffice for infinitude.

**A positive result across many shifts.** Put $q=3\cdot5\cdots23$ over odd primes and take $2iq,\ 2+2(i+5)q$ for $0\le i<25$. This admissible 50-tuple has 73 positive differences including 2. [Polymath8b, Theorem 3.2(i), Proposition 4.2 and Section 5.3](https://arxiv.org/pdf/1407.4897) give a route to a quantitative lower bound. Restrict to allowed classes modulo the small primorial $W$ in the sieve. The positive weighted surplus of prime hits above one is $\gg X/(W(\varphi(W)L/W)^{50})$ per class. Applying Cauchy with the fourth-moment divisor-sum estimate there costs at most a constant times the same mass for the second moment of the weights. Summing over $\asymp W(\varphi(W)/W)^{50}$ classes gives $\gg X/L^{50}$ translates with at least two primes. There are boundedly many representations and only fixed endpoint losses. Taking $A>50$ transfers the lower bound to the sum of the 73 background-cancelled correlations, hence also to their maximum up to a constant. The winning shift can vary. Neither admissibility nor the guarantee of two occupied positions requires a hit inside one designated pair.

## 8. A single corrected score and a Fourier question

Here is a stronger working reduction for review. Choose a sufficiently small fixed $0<\rho<1/50$ and $R=X^\rho$. Write $a_d(t)=[d^2\le t]-2[d=1]$,
$$
 H_q(t)=\sum_{q\mid d}a_d(t)/d,\qquad z_r(t)=\sum_{s\le R/r}\mu(s)H_{rs}(t).
$$
Use the primes in $(R,2R]$ and their unordered distinct pairs $l,l'$. If their number of pairs is $N$, set $w_{rll'}=rll'z_r/N$ for $r\le R$, zero elsewhere. Alternatively use primes in $(R,R^2]$ and $w_{rll'}=rz_r/\sum_{i<j}1/(ij)$ with $i,j$ running over that prime band. The factorization defining each weight is unique. Put
$$
 F(v)=G_0(v)-\sum_{d\mid v}w_d(v),\qquad D_h=\sum_{n\in I}F(n)F(n+h).
$$
This section reuses $F,D$ for a different score. The proposed estimate is $D_h=T_h+O_\rho(X^{1-\rho/100})$ uniformly for $1\le h\le X^{1/4}$. It would allow a signal much smaller than $U$. Rounding scores down to multiples of $1/\lceil X^\rho\rceil$ costs $X^{1-\rho+o(1)}$.

**What needs checking for the power saving.** With $b_d=a_d-w_d$, inversion gives $\sum_{q\mid d}b_d/d=0$ for $q\le R$, summing over multiples. Thus $F=P+\sum_{d\mid v}b_d(v)$. In the pure divisor term the local kernel is $\sum_{q\mid d,e}c_q(h)/(de)$ with Ramanujan sums $c_q$. The long-long main term matches Motohashi's formula by differentiating $\sum c_q(h)q^{-2-s}=\sum_{d\mid h}d^{-1-s}/\zeta(2+s)$ twice. Short weights use residue counting and partial summation. The remaining kernel tail is $O(X^{1+o(1)}/R)$. For a prime against a divisor sum one must also remove divisors meeting $h$ and separate primitive conductors at $R^{1/4}$. For low conductors use inversion after expanding coprimality, retaining the tails. For high conductors the needed power saving uses specifically the large-conductor term in [Assing, Blomer and Li, Section 4, (4.2)](https://arxiv.org/pdf/2005.13915v1#page=17) before their GRH step, with $\rho/4$ below the allowed exponent. Short corrections use [Sedunova, Proposition 1.3](https://www.numdam.org/item/10.5802/jtnb.1098.pdf#page=4). This uniform reduction needs independent review. An arbitrary fixed log saving alone would not give the stated power saving.

**The unresolved shift.** For $H=\lfloor X^{1/4}\rfloor$ and $W=\prod_{p\le c\ell}p$ with fixed $c>0$, [Matomäki, Radziwiłł and Tao, Theorem 1.3](https://arxiv.org/pdf/1707.01315#page=8) gives the average prime correlation $\sim U$ over $1\le h\le H,\ h\equiv2\bmod W$. The exceptional set allows arbitrary fixed log savings, $W=L^{c+o(1)}$, and the singular series averages to $S+o(1)$ since any odd prime dividing such an $h$ exceeds $c\ell$. Expand the extra factors $1+1/(p-2)$ over divisors and average their multiples. The nonconstant terms cost $O(\sum_{p>c\ell}p^{-2}+WL^{O(1)}/H)$. Thus under the reduction, writing $\bar D$ for that mean, even $D_2\ge X^{-\rho/200}\bar D$ on arbitrarily large blocks would suffice.

With $f(\theta)=\sum_{n\in I}F(n)e^{2\pi i n\theta}$, the integral of $|f|^2\cos(4\pi\theta)$ gives the shift-two correlation up to endpoints. For $M=\lfloor H/W\rfloor$, multiply the integrand by
$$
 K^\circ=\frac{K-1/M}{1-1/M},\qquad
 K=\left(\frac{\sin(\pi MW\theta)}{M\sin(\pi W\theta)}\right)^2 .
$$
This gives a triangular average over $2\pm jW,\ 1\le j<M$, excluding shift two. Under the same estimates its integral $V\sim U$. With $1-K^\circ\ge0$, let $A_+,A_-$ be the positive and negative masses of the remaining integrand. A sufficient open inequality is $A_--A_+\le(1-\epsilon)V$ infinitely often for some fixed $\epsilon>0$. Each mass is large. Indeed $|\cos|\ge\cos^2$ brings in half the full energy and shift four. The smoothed terms use only shifts through $H$ and the zero shift with coefficient $O(1/M)$. The original narrow correction has estimated energy of order $XL^5$, the wide one of order $XL^3$, against prime energy of order $X/L$. A direct absolute bound misses this cancellation.

There is also a limitation to comparing nearby shifts alone. In artificial data one can perturb widely separated edges of length two, pairing edges with identical local patterns and putting opposite signed unit changes at matching endpoints. Correlating the signs between ends changes shift two while matching the histogram between the two artificial vectors. At each other fixed shift the linear changes cancel between matched patterns, and the changed endpoints do not meet. Such a perturbation breaks the defining arithmetic of $F$. A promising next estimate would need to exploit that arithmetic at the singled-out shift.

**Where the work stops.** The total moment lower bounds, finite recoveries and average over shifts all leave a choice. Prove a one-sided excess at the correct shift, prove a lower bound for two simultaneous survivors above the explicit false-pair budget, or obtain independent cancellation in the signed divisor measurement. We have no such estimate. The [guide](twin-prime-search.html) distinguishes the finite demonstrations from these asymptotic questions.
