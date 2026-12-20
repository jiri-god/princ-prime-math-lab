# The Search for Infinitely Many Twin Primes

Princ Prime Math Lab · Jiří Princ · Research note for independent review · 20 December 2026

[Illustrated story](https://math.princ.biz/twin-prime-search.html) · [Bounds and derivations](https://math.princ.biz/twin-prime-bounds.md) · [Arithmetic checks](https://math.princ.biz/data/twin-prime-search-check.py)

**The twin prime conjecture remains open.** We started by trying to make twin primes visible. The question gradually changed. If we hide the labels, which measurements still force two primes to appear two steps apart? Can we prove that the forcing happens again, however far out we go?

Three results tell much of the story.

- **One location.** One test using zeta zeros counts prime neighbours. Another checks a single odd number. Together their finite certificates cover 2,177 inputs, comprising 1,666 pair centres and 511 single numbers. Extending the tests to all eligible inputs takes separate analytic arguments.
- **A finite block.** In three examples we could certify at least 21 pairs per block from parity data, even though those data forced no particular pair.
- **Arbitrarily high blocks.** In one of our current approaches a sifted average has a working lower bound of 0.20444707. A lower bound above 0.497025622 by a fixed margin on an unbounded sequence of blocks would imply infinitely many twins. The gap is open.

Some links below lead to earlier technical notes with proofs and checkers. We also describe exploratory calculations, proposed extensions and conditional arguments. These have different evidential weight. OpenAI Codex assisted with exploration, derivations, programming, checks, literature searches and writing. This account has not been peer reviewed. We make no priority claim.

## 1. What would count as success?

A pair is $(p,p+2)$ with both numbers prime. Write $I=(X,2X]$, $L=\log X$ and

$$
T=T(X)=\#\{p\in I:p\text{ and }p+2\text{ are prime}\}.
$$

The left endpoint decides which block gets the pair. The right endpoint may lie beyond $2X$. All logarithms are natural unless a base is given. Use the reference scale

$$
C_2=\prod_{\substack{r>2\\ r\ \mathrm{prime}}}\left(1-\frac1{(r-1)^2}\right),
\qquad S=2C_2,\qquad U=\frac{SX}{L^2}.
$$

There are three different targets, in increasing order of strength.

1. $T(X)>0$ for arbitrarily large $X$. This is equivalent to infinitely many pairs.
2. $\limsup_{X\to\infty}T/U>0$. This would give at least a fixed positive fraction of the predicted count along some sequence.
3. $T/U\to1$. This is the [Hardy–Littlewood prediction](https://doi.org/10.1007/BF02403921) for these blocks.

The last two are useful because they give us a scale on which to compare terms. Infinitely many hits could still be very sparse. Throughout, a sufficient condition for the second target can ask much more than the first.

## 2. A drawing, a sieve and a wave

### Where a number sits

[Princ–Ulam–Sacks Space](https://math.princ.biz/puss.html) grew out of the square Ulam spiral and the round Sacks spiral. We compared their positions, continued the construction between integers and mapped the complex plane into four bounded coordinates. Integer $n$ sits at $F(1/2,n)$. The fourth coordinate retains the height parameter even when two projected points nearly coincide.

You can explore the [neck](https://math.princ.biz/neck.html), [unfold the surface](https://math.princ.biz/unfold.html), look at [resonance](https://math.princ.biz/resonance.html) and compare [speeds along the curve](https://math.princ.biz/zero-speeds.html). None of these distances defines a twin pair. We need an exact difference of two in the original numbers.

The first useful warning came from the [four-layer sieve](https://math.princ.biz/layers.html). For each fixed finite sieve limit at least 5, four shifts $c$ can be chosen so that, for every integer $k$, at least one of the pairs

$$k(k+1)+c-1,\qquad k(k+1)+c+1$$

escapes every prime divisor up to that limit. Three shifts cannot cover all inputs. The order of the choices matters. The shifts depend on the limit. Through 5, the layer $c=10$ at $k=10$ passes both $119=7\cdot17$ and $121=11^2$.

### What the wave measures

In the [wave exhibit](https://math.princ.biz/wave.html) a sum over zeta zeros sets the brightness. A separate sieve supplies the labels used for comparison. Turn the labels off and consider the data needed to justify a threshold.

The [Guinand–Weil explicit formula in the proof of Lemma 5](https://arxiv.org/pdf/1309.1526#page=7) relates smoothed sums over zeros to an arithmetic sum together with pole and gamma terms. A natural mark at an integer $m>1$ is

$$
w(m)=\frac{\Lambda(m)}{\log m}
=\begin{cases}1/j & m=q^j\text{ for a prime }q,\\0&\text{otherwise.}\end{cases}
$$

Here $\Lambda$ is the von Mangoldt function. A prime square is already half as bright as a prime. At the centre 24 we see 23 and 25. A detector has to allow for the square.

The [Fejér construction](https://math.princ.biz/fejer.html) puts two peaks around $\pm\log\sqrt{n^2-1}$. On the positive side the desired values $\log(n-1)$ and $\log(n+1)$ are equally far from the peak. A squared sinc and a Gaussian suppress other inputs. For multiples of six $n\ge30$ the proposed test compares its score with $7/4$.

A different [pair of tests](https://math.princ.biz/prime-tests.html) uses the following convention. For each nontrivial zero $\rho=\beta+i\gamma$ put $\eta=1/2-\beta$, $z=\gamma+i\eta$ and $l=\log x$. For an even profile $P$ supported on $[-b,b]$, define

$$
T_P(x)=\frac{P(0)}l-\frac{2}{\sqrt x\,l}\Re
\sum_{0<\gamma<bx}
\left(P(\gamma/x)+\frac{i\eta}{x}P'_{\rm reg}(\gamma/x)\right)\cos(lz).
$$

Count every zero with multiplicity. Use the ordinary derivative away from the corners and zero at them. Keeping the complex cosine and the correction involving $\eta$ allows the proposed proofs to work without assuming the Riemann hypothesis (RH). Replacing all zeros by their heights alone would require justification. For the finite tables the required zeros were checked on the critical line.

- For $x=n$ a positive multiple of six, take $b=\pi/3$ and $P(t)=4\sqrt3\sin(b-|t|)$ inside the window. Count how many of the two thresholds $23/25$ and $9/5$ the score strictly exceeds. The proposed answer is the number of primes among $n-1,n+1$. At 24 the score is about 1.75968. It exceeds one threshold and does not specify which side is prime. The pair $(3,5)$ has centre 4 and needs separate treatment.
- For odd $x=m\ge3$, take $b=\pi$ and $P(t)=2(1-|t|/\pi)_+$, where $u_+=\max(u,0)$. The proposed prime test is $T_P(m)>3/4$. At 9 the score is about 0.72032.

The [Arb certificate](https://math.princ.biz/H308-Arb-certificate.zip) supplies 10,694 zero brackets, a completeness check and interval arithmetic for 1,666 centres through 9,996 and 511 odd inputs through 1,023. That gives 3,843 threshold comparisons. The [proof paper](https://math.princ.biz/prime-tests-proof.pdf) treats the remaining ranges analytically, starting at 10,000 and 1,024 respectively for eligible inputs. The [review instructions](https://math.princ.biz/prime-tests.md) describe the checks. An interval touching a threshold is inconclusive.

**Shorter windows under review.** For odd $m$ we have also studied a trapezoid of height 2 out to $\pi/2-d$, tapering linearly to zero at $b=\pi/2+d$, with $d=16/\sqrt{m+256}$. The proposed threshold stays $3/4$. For twin centres another candidate uses $b=4\pi/15$ and the threshold 1.54. Its kernel is

$$
\frac{1}{2\pi}\int P(t)e^{ity}\,dt
=C\operatorname{sinc}^2(\pi y/30)
\prod_{j\in\{5,11,13\}}
\big(\cos(\pi y/15)-\cos(\pi j/15)\big),
$$

with $\operatorname{sinc}(u)=\sin(u)/u$, extended by 1, and $C$ chosen to give value 1 at $y=1$. The knots of $P$ are multiples of $\pi/15$ in the support. The zeros of the kernel at unwanted integers help, but the actual argument is $n\log(1+j/n)$. Bounding this displacement is essential. Our additional proposed threshold 0.569 for at least one prime uses [Katz and Pratt, Theorem 1.2](https://arxiv.org/pdf/2507.12397v3#page=2) on $x^2-2=y^p$ for prime exponents from 3 to 13. The upper threshold does not use it. These variants have separate working arguments and finite checks. The linked Arb certificate covers the two earlier profiles only.

[Sampling admissible residue classes](https://math.princ.biz/sparse.html) changes the question again. For each fixed $\alpha>0$ the construction chooses a fixed wheel first, then uses zeros up to $\alpha m$ for sufficiently large $m$. Growing the wheel permits a sublinear height. The auxiliary congruences carry information and the number of zeros differs from their height. No speed claim follows.

## 3. Can we add up the readings?

A pointwise error tending to zero can still accumulate. In the [prime squares example](https://math.princ.biz/squares.html), $157607=17\cdot73\cdot127$ and $157609=397^2$. The ideal endpoint marks sum to $1/2$. The polynomial $x(x-1)/2$ would give 1 on two primes, but here it gives $-1/8$. Such terms can force a strong natural boundary for the unfiltered power series even if there are only finitely many twins. Removing proper powers and proving absolute summability of the remaining errors changes what one can infer.

### One hit at one scale

Let $a_n=I_n+r_n$ where $I_n$ is zero or one and $\sum_n|r_n|<\infty$. Put

$$A(t)=\sum_{n\ge1}a_ne^{-tn},\qquad D_q(t)=A(t)-A(qt).$$

Infinitely many marks are equivalent to $A(t)\to+\infty$ as $t\downarrow0$. The [Abel test](https://math.princ.biz/twin-primes.html) asks for less information. For any fixed $0<c<\sqrt5-2$, infinitely many marks are equivalent to

$$D_2(2^{-j})>c\quad\text{for infinitely many integers }j\ge0.$$

To see why, put $\varphi=(1+\sqrt5)/2$. Each sufficiently large mark $n$ has a scale with $n/2^j$ between $\log\varphi$ and $2\log\varphi$. Throughout that interval $e^{-x}-e^{-2x}\ge\sqrt5-2$. Other marks contribute nonnegatively and the error in the difference tends to zero by dominated convergence. Finitely many marks give limit zero. If the summability assumption is dropped, $a_n=1/n$ with no marks gives limit $\log2$.

The [two-window Tauberian result](https://math.princ.biz/twin-primes.html#tauber) says that both $D_2$ and $D_3$ have finite limits through **all real** $t\downarrow0$ precisely when the set of unit marks is finite. Doubling alone can conceal structure. For marks at the powers of two, $D_2(t)=e^{-t}$ by telescoping.

Change the coefficients to $I_n(\log n)^2/n$ for $n\ge2$, with $I_n$ indicating a pair starting at $n$. Now [the two limits](https://math.princ.biz/twin-primes.html#hardy-littlewood)

$$D_q(t)\longrightarrow S\log q\qquad(q=2,3)$$

are equivalent to the full Hardy–Littlewood asymptotic. The [proofs](https://math.princ.biz/abel.md) exploit the incommensurability of $\log2$ and $\log3$. Two close numerical readings at one scale do not establish either limit.

### Which pairs of zeros matter?

In [Five weights and a mirror](https://math.princ.biz/diagonal.html) take centres $n\ge18$ divisible by six, excluding centres where either endpoint is a perfect power. The reference positions $n-6,n,n+6$ have at least two distinct prime factors. Their Mangoldt weights vanish. They let us estimate a smooth background at the two endpoints.

When multiplying zero sums, pair each copy of $\rho$ with exactly one copy of $1-\rho$ in the second factor. In the specified reflected combination of five products, this difference-phase diagonal has order $1/(n^2\log n)$. The rest, including unpaired terms and the same-sign phases, gives the twin indicator up to $O(n^{-3/2})$. The part one might hope to discard as oscillatory carries the count.

A separate, **RH-dependent** calculation in this normalisation asks about all nearby pairs. After reflecting the second index, retain $|\gamma-\gamma'|\le H_n$ with $H_n=o(\log n)$, using both signs of the ordinates. Our working estimate for their signed contribution is $o(1)$ per centre. The local mean-square input here needs uniformity right up to the endpoint, as in [Goldston–Montgomery, Lemma 8](https://doi.org/10.1007/978-1-4612-4816-3_10). This leaves a sum over distant pairs and gives no summable error by itself.

Another route [shifts a product directly](https://math.princ.biz/shifted.html). Fix $\epsilon>0$ and a smooth $0\le f\le1$ supported compactly in $(1,2)$ with $f(3/2)=1$. With the normalisation and prime-power corrections in that note, one list of complex zeros up to height $2(\pi+\epsilon)X$ gives

$$3S_f(X)=\sum_{p\ \mathrm{prime}} f(p/X)\mathbf1_{\mathbb P}(p+2)+O(1/\log X).$$

A hit at $p$ can be placed at the maximum by taking $X=2p/3$. Thus infinitely many twins are equivalent to $\limsup 3S_f(X)\ge1$. We still need a lower bound for that particular shift.

## 4. The 10,010 boxes

> We know they’re in there. We just don’t know where.

Put four boxes in a square. Choose a secret row and put a red marble in each box in it. Choose a secret column for two blue marbles. Exactly one box holds both colours. Any box could be that one.

Now take **10,010 consecutive indices** $K\le k<K+10010$. Box $k$ has two bits, the primality of $6k-1$ on the left and of $6k+1$ on the right. To make the clues we used the actual primes. We then hid the bits and gave the reconstruction only these data.

- For each modulus $q=1,\ldots,165$ and each residue of $k$ modulo $q$, give the parity of the number of left marks and separately the parity of the number of right marks.
- Force a zero on the left for $k\equiv1\bmod5$ and on the right for $k\equiv4\bmod5$.

Any binary arrays meeting the clues are allowed. We supply no parity of the **intersection**. Here are the finite results. Direct counts in the last column were kept separate from the deductions.

| First index $K$ | Pairs forced at specific positions | Proved lower bound | Direct count |
|---:|---:|---:|---:|
| 10,010 | 0 | 21 | 615 |
| 1,000,000 | 0 | 21 | 338 |
| 10,000,000 | 0 | 21 | 251 |

### How six became fifteen and then twenty-one

Encode the change in one array as a polynomial of degree below 10,010 with coefficients in the two-element field. Its remainder modulo $z^q+1$ records the changes in the residue parities. Every such remainder must vanish. With the masks imposed, the computations left 38 free bits on each side. Every unmasked position could still change. As the two sides can be chosen independently, any proposed pair could be removed in some compatible solution.

At each position multiply the two affine expressions for its bits. Allow the $38^2$ products of free variables to be independent unknowns. This gives a larger set of possible intersection vectors and only $38+38+38^2=1520$ unknowns. Every lower bound valid after this relaxation applies to the actual intersection.

1. Six disjoint sets of rows each contradicted an all-zero intersection by XOR. Each set required at least one pair.
2. Within each of the three allowed classes $k\equiv0,2,3\bmod5$, eliminate the unknowns to obtain parity checks on the intersection. Its required check vector could not be made by adding four or fewer columns. So each class required at least five pairs.
3. Order the 6,006 jointly allowed positions. Split them at ranks $\lfloor6006j/15\rfloor$ for $0\le j\le15$. Take four consecutive pieces at a time, wrapping around. All 15 windows required at least five pairs. For six of them the checks also excluded five, by looking for a sum of three columns plus a sum of two. Every position counts four times. Hence at least $\lceil(9\cdot5+6\cdot6)/4\rceil=21$ pairs.

This version describes how the computation was performed and what it found. A full independent reproduction of the lower bound of 21 is still pending. We have no proof that 21 is sharp. The experiment asks how much information survives compression. To reach the conjecture we would still have to obtain sufficiently strong clues in arbitrarily high blocks.

### How much is hidden in one number?

In another experiment we covered six cards around the centres 420, 426 and 432. For visible indices we imposed $x_i+x_j\le1$ when $2\le i<j$ and $i\mid j$. Hidden cards were excluded even as divisors. We compared the partial sum of $-x_j\log(1-j^{-74})$ with $\log\zeta(74)$, allowing for the unknown tail. Moving the visible cutoff from 433 to 493 narrowed eleven possible six-bit patterns to one. The one reading carried many digits.

In a related model with three consecutive centres spaced six apart, the visible constraints extend to all other integers. Our working argument for sufficiently large centres gives a striking description. With exact Euler-product readings at 4 and 8, the possible six-bit patterns are the true one and all patterns having at least two more ones. Thus the **minimum** number of full boxes is the true count. For a true pattern with just two marks in one box, four marks placed in three boxes force some overlap but can move it elsewhere. Adding the reading at 12 singles out the truth. None of this forces a particular true pattern to recur.

Even the number of zero heights used by a method can be misleading. In one twelve-card example, fourteen heights, an initial table through 120 and analytic terms gave 101 certified decimal places of $-\zeta'(13)/\zeta(13)$. Testing the 4,096 possibilities also used visible primes through twelve million. A different weight distinguished them with no individual heights, using a collective bound on the zeros, 223,487 visible primes through 3.1 million and contributions from their powers. The information budget changed with the measurement.

## 5. Can a rule keep finding pairs?

The [bounded-gaps theorem of Polymath, Theorem 3.2(i)](https://arxiv.org/pdf/1407.4897#page=8) gives infinitely many translates of an admissible set of 50 shifts containing at least two primes. Admissible means the shifts miss at least one residue modulo every prime. We can arrange 25 disjoint pairs of shifts two apart in 423 consecutive positions. The two guaranteed primes could belong to different pairs.

Even counting only **distinct positive differences**, an admissible set of 50 shifts offering difference two has at least 73. Subtract the smallest shift and halve. The resulting set contains two consecutive integers and occupies exactly two classes modulo three. Within the larger class there are at least 24 differences. Across classes there are at least $50-1$ by the elementary sumset bound. Orient these from one class to the other. The signed differences all have the same nonzero residue modulo three, so taking absolute values loses none. The bound 73 is attainable. For $q$ the product of the odd primes up to 50, take $2iq,2iq+2$ with $0\le i<25$. Each small odd prime sees only two residues. This long template minimises the number of differences. The compact example spans just 422 but has 202 distinct differences.

### Moving a window by one

For $k\ge2$ write $a(k)$ for the twin bit at centre $6k$. This convention leaves the initial pairs $(3,5)$ and $(5,7)$ aside. Use XOR, addition modulo two, and let $s=0$ or $1$.

$$
b_s(k)=\bigoplus_{k\le i<2k+s}a(i),\qquad
d_s(k)=b_s(k)\oplus b_s(k+1)=a(k)\oplus a(2k+s)\oplus a(2k+s+1).
$$

One change guarantees a hit at one of three addresses. The [window reconstruction](https://math.princ.biz/parity.html) uses $s=0$ alone. The restrictions modulo five leave at most one possible child among $2k,2k+1$ for each allowed parent. Following such a path eventually reaches a forced zero. For example, from a multiple of five the path keeps doubling, and some $2^j\equiv1\bmod(6k-1)$ makes $6\cdot2^jk-1$ composite. Thus infinitely many twins are equivalent to infinitely many changes. They are also equivalent to infinitely many ones in $b_0$.

For $101,103$ the index is 17. Here $a(17)=d_0(8)\oplus d_0(4)=1\oplus0$. Overlap needs care. Both $d_0(15)$ and $d_1(14)$ are one because of the same $179,181$ at index 30. The two changes cancel in XOR, giving $a(15)=d_0(15)\oplus d_1(14)=0$ by the mask modulo five. Indeed $a(15)=0$ since $91=7\cdot13$.

### Finite machines and almost primes

Can a simple machine pick an infinite set of good indices just by reading digits? For any fixed integer base, [a finite automaton](https://math.princ.biz/automata.html) accepting infinitely many canonical numerals must miss changes, even with a [fixed search radius](https://math.princ.biz/neighborhood.html). Repeating a loop can preserve a chosen divisor of an endpoint while increasing the endpoint until the divisor is proper. With exponentially many accepted words, the [fraction of misses](https://math.princ.biz/frequency.html) tends to one, counting all words up to length $N$. A [growing-radius variant](https://math.princ.biz/growing-radius.md) gives quiet stretches along a subsequence.

Almost primes are more accessible. Take binary words without adjacent ones and ask about $6k-1,6k+1,k^2+1$. The word $1010$ gives $k=10$ and values 59, 61 and 101. For sufficiently small fixed $\delta>0$ our proposed sieve bound gives order $\varphi^N/N^3$ inputs of length at most $N$ with every prime factor of all three values at least $e^{\delta N}$. Their number of factors is bounded. The exponent three reflects the distinct irreducible factors over the rationals. For related work on digit constraints see [Saavedra-Araya](https://arxiv.org/abs/2411.07418) and [Dartyge and Mauduit](https://doi.org/10.1006/jnth.1999.2458).

### What an imitation can preserve

The [missing twins construction](https://math.princ.biz/missing-twins.html) keeps any prescribed finite prime prefix and can avoid all subsequent pairs. Counts in individual residue classes still differ from the prime counts by only $O_q(\log x/\log\log x)$ for each **fixed** modulus $q$. There is no uniformity here for growing moduli.

We also explored generalised Euler products with composite generators after a long prime prefix. In a working construction the new generators avoid further pairs while the product continues as $Z(s)=\zeta(s)e^{H(s)}$ with $H$ entire and $H(1)=0$. This preserves zeros, pole and residue. The Dirichlet coefficients now count decompositions into generators, possibly with multiplicities. The usual functional equation is lost and $Z'/Z$ picks up $H'$. The wave would have to change too. This tests the assumptions used to recover arithmetic from zeros.

## 6. Measuring twice

A reading of one could mean $1+0$ or $1/2+1/2$. Square each reading **before** adding. The totals become $1+0=1$ and $1/4+1/4=1/2$. Can we use this distinction when a good sieve still admits many products of two primes?

Take prime $p\in I$, put $m=p+2$ and define

$$
v(m)=\frac{\Lambda(m)^2+(\Lambda*\Lambda)(m)}{\log^2m},
\qquad M_j=\sum_{\substack{p\in I\\p\ \mathrm{prime}}}v(p+2)^j.
$$

The first square is pointwise. The convolution sums $\Lambda(d)\Lambda(m/d)$ over divisors $d$ of $m$. Here is the full table, including an auxiliary reading $B_2$. The letters $q,r$ denote distinct primes and $a,b$ positive integers.

| Shape of $m$ | $v$ | $B_2$ |
|---|---|---|
| $q^a$ | $1/a$ | $2/a-1/a^3$ |
| $q^a r^b$ | $2\log q\log r/\log^2m$ | $3abv^2$ |
| At least three distinct prime factors | 0 | 0 |

A prime scores one. Every composite scores at most half by $4(a\log q)(b\log r)\le\log^2m$ in the middle row. [Chen's theorem in the form given by Green and Tao, Theorem 6.1](https://www.numdam.org/article/JTNB_2006__18_1_147_0.pdf#page=20), supplies $\gg X/L^2$ starting primes in the block with $p+2$ prime or a product of two primes above $p^{3/11}$. Their scores are bounded below by a positive constant for large $X$. So $M_1\gg X/L^2$. Products of two primes could supply the entire lower bound.

### Three lessons from physics

We developed these arithmetic tests independently before making the following comparisons.

**Bound a single event.** In [Chavez-Mackay, Grünwald and Rodríguez-Lara, equation (13)](https://arxiv.org/pdf/2002.05937#page=3), a lower bound for the single-photon probability can be written $\Pr(N=1)\ge\mathbb E[N(2-N)]$ for a random photon count $N$. The quadratic pays one at one, zero at zero and two, and a negative amount above two. For $v>0$, set $x=1/v$. Then $v^3x(2-x)=2v^2-v$. Give $v=0$ a contribution of zero. The same algebra gives

$$2M_2-M_1\le T.$$

The reciprocal score can be fractional. The parallel ends at the inequality.

**Cancel a specific background.** [Cvetojevic and colleagues](https://arxiv.org/abs/2206.04977) combined three beams in a laboratory interferometer. Differencing two dark outputs helped suppress path errors while testing for a simulated companion. In arithmetic we can ask for a combination that gives exactly zero on every $qr$, even for two very unequal factors. The table gives

$$S_2(m)=\frac{3v(m)^2-B_2(m)}2,\qquad \sum_p S_2(p+2)\le T.$$

The score is one on primes, zero on $qr$ and nonpositive on all other composites. It can lose ground. At $25$ the first lower score is zero and $S_2=-1/16$.

**Check whether the readings determine the answer.** [Scott Lawrence, sections II–III](https://arxiv.org/pdf/2408.11766#page=2), studies bounds over nonnegative spectra compatible with measured correlations. Here set $H=\sum_p B_2(p+2)$. In units of $U$, give primes mass $A$ and model products $qr$ by $B\,dx/[2x(1-x)]$ on $0<x<1$ with $v=2x(1-x)$. This formal measure has infinite mass but finite weighted moments. Its contribution to $M_2/U$ is $B\int_0^1 2x(1-x)\,dx=B/3$.

| $(A,B)$ | $T/U$ | $M_1/U$ | $H/U$ | $M_2/U$ |
|---|---:|---:|---:|---:|
| $(1,1)$ | 1 | 2 | 2 | $4/3$ |
| $(0,2)$ | 0 | 2 | 2 | $2/3$ |

Both models agree on $M_1$ and $H$. Squaring before summation separates them. Neither model establishes which factorisations occur after actual primes.

### A check at one million

At $X=10^6$ we counted 70,435 starting primes and 6,702 twin pairs. In a numerical illustration, taking ceilings of the first and second lower sums gave **4,768 and 6,527**. A third combination gave **6,702**.

For the third score put $W=2/a-1/a^2$ and $B_3=2/a-1/a^5$ on $q^a$. On $q^a r^b$ put $W=v$ and $B_3=(15/2)(ab)^2v^3$. Both vanish on the last row. Sum

$$(6WB_3-5B_2^2)(3W^2-2B_2).$$

The first factor kills the entire middle row. On proper prime powers the first factor is positive and the second negative. All three calculations used known factorisations. How much they subtracted can be tested exactly on each shape. An independent estimate for their sums is still needed.

A separate blind check used $63\,000\,000<p\le126\,000\,000$. We saw twelve rounded moments before seeing the direct count. The first nine suffice. Write $T_8$ for the Chebyshev polynomial with $T_8(\cos u)=\cos(8u)$. Then

$$P_9(v)=vT_8(4v-1)/665857$$

equals one at one and has absolute value at most $v/665857$ on $[0,1/2]$. Summing the polynomial and allowing for both this leakage and the rounding error leaves just one integer, **247,366**. A separate sieve agreed. The [Python checker](https://math.princ.biz/data/twin-prime-search-check.py) repeats the inference from nine supplied intervals of radius $10^{-12}$. The original measurements themselves came from factorisations.

For the second score our working error bound is

$$3M_2-H=2T-E,\qquad 0\le E\ll U/L^2.$$

Only repeated factors can cause a loss. For instance $q^a r$ with $a\ge2$ costs $3(a-1)v^2$. For $q^a\le\sqrt X$, an upper sieve on $r$ and $q^a r-2$ gives $O(X/(q^aL^2))$ possibilities. Use $v\le2\log q/L$ and the convergence of $\sum_{q,a\ge2}(a-1)(\log q)^2/q^a$ over prime bases and exponents at least two. The remaining shapes cost less. A positive difference $3M_2-H$ on arbitrarily high blocks would already suffice for infinity. A fixed positive margin after division by $U$ along a sequence is equivalent to $\limsup T/U>0$. We cannot yet prove either inequality.

### Why a threshold below half can work

Now keep only $m=p+2$ with **no prime divisor at most $X^{1/4}$**. Let $Q$ count them and $G$ sum their scores $v$. The [companion note with bounds and derivations](https://math.princ.biz/twin-prime-bounds.md) gives the working estimates

$$
\frac QU\ge B-o(1),\qquad B=\tfrac72\log3-4\log2,
\qquad \liminf\frac GQ>0.20444707.
$$

Here $B$ has a new meaning. The sieve starts at a lower cutoff, then charges losses according to the least prime factor. The calculation subdivides the log-factor range $[1/4,1/3]$ into 2,016 bands. It caps products of three primes and limits how many two-prime products can have the smallest scores. The retained prime and two-factor contributions each score at least $3/8-o(1)$. Counting just these contributions in the estimates yields the full-block bounds

$$\liminf M_1/U>0.21928,\qquad \liminf M_2/U>0.08223.$$

The earlier first-moment estimate was 0.20145. Key analytical inputs include [Iwaniec's linear sieve](https://matwbn.icm.edu.pl/ksiazki/aa/aa37/aa37127.pdf#page=3), [Bombieri–Friedlander–Iwaniec, Theorem 10](https://doi.org/10.1007/BF02399204), [Wu, Lemma 2.2](https://arxiv.org/pdf/0705.1652#page=5), [Maynard](https://arxiv.org/pdf/2006.07088#page=7) and [Pascadi, Proposition 4.4](https://arxiv.org/pdf/2505.00653#page=20). Applying their estimates with our particular weights and cutoffs requires review. The [arithmetic checker](https://math.princ.biz/data/twin-prime-search-check.py) addresses the numerical steps.

Now give the composites every advantage. Put the brightest ones in first. For fixed $0<t<1/3$, a composite with $v>(1-t^2)/2$ must be a product of two primes, possibly equal, both exceeding $X^{(1-t)/2}$. An upper sieve for $m-2$ prime caps their count in units of $U$ by $8\operatorname{atanh}t+o(1)$. Set $s=\tanh(B/8)$. Start everyone at $(1-s^2)/2$, add the prime excess, and integrate the cap against $t\,dt$ from 0 to $s$ for the composite excess. This gives

$$
\frac GQ\le\frac{4s}B+\frac{1+s^2}{2B}\frac TU+o(1)
\le0.497025622+0.474457\,T/U+o(1).
$$

Thus **$\limsup G/Q>0.497025622$ would suffice**. Even the formal zero-twin model above reaches $1/(2\log3)\approx0.455120$ after restricting its two factors to log fractions between $1/4$ and $3/4$. The lower bound 0.20444707 still allows that model.

## 7. Can a score supported on composites tell us about twins?

Here we go back to **every integer** $n\in I$. Choose a sieve cutoff $5\le Y<\sqrt X$. Call an integer rough if no prime up to $Y$ divides it. Write $N(Y)$ for the number of pairs $n,n+2$ with both entries rough, and $J(Y)$ for the ones with at least one composite entry. Exactly

$$N(Y)=T+J(Y).$$

Use brackets for indicators. For an address $m$ in the block or its two-place extension put

$$
\begin{aligned}
\nu(m)&=\#\{q\le Y:q\text{ prime},\ q\mid m\},\\
P(m)&=[\nu(m)=0],\qquad A(m)=\nu(m)-1,\\
R(m)&=9[m\equiv15\bmod30]+[m\equiv12\bmod30],\\
G_Y(m)&=(\nu(m)-1)_++R(m)=A(m)+P(m)+R(m),\\
D(Y)&=\sum_{n\in I}G_Y(n)\big(G_Y(n+2)-G_Y(n+1)\big).
\end{aligned}
$$

Every nonzero score requires two different small prime divisors. Their product is smaller than the address, so there are at least three prime factors counting multiplicity. We need no primality labels from the block to evaluate $D$. Even the sum of Möbius values over squarefree divisors formed from **at least two** different small primes gives $(\nu-1)_+$ by the binomial theorem. The full list of where those divisors hit can itself encode substantial information.

### Where 9 and 1 came from

Expand the two correlations. The term in $P$ against $P$ is exactly $N(Y)$, since consecutive numbers cannot both escape division by two. In $A$ against $A$ different moduli cancel in the main term by the Chinese remainder theorem. The prime two leaves $X/2$. The mixed terms with $P$ and $A$ give a main term $-2\sum P$. The two corrections solve both cancellation equations

$$
\frac12+\frac{-2\cdot9+3\cdot1}{30}=0,\qquad
-2+\frac{2\cdot9-2\cdot1}{8}=0.
$$

There are eight units modulo 30 and neither shift connects two corrected positions. The remaining errors depend on how the rough numbers distribute in reduced residue classes. This is where analytic theorems on primes enter the proof. At both fixed cutoffs used next our working transfer is $D(Y)=N(Y)+o(U)$.

### What fraction would have to survive?

First fix a loose cutoff $Y_0$ and a stricter one $Y_1$, each a function of $X$. Set $N_i=N(Y_i)$. Suppose

$$\liminf N_0/U\ge b>0,\qquad \limsup J(Y_1)/U\le e.$$

Along any sequence realising the upper limit of the ratio, $N_1/U=(N_1/N_0)(N_0/U)$. Thus

$$\limsup T/U\ \ge\ b\limsup(N_1/N_0)-e.$$

A ratio strictly above $e/b$ in the upper limit would suffice. The same test applies to $D(Y_1)/D(Y_0)$ when both errors are $o(U)$.

Now put $Y_0=X^{1/7}$, $Y_1=X^{0.4999}$. The [technical estimates](https://math.princ.biz/twin-prime-bounds.md) lead to the working choices

$$b=14.08,\qquad e=\frac4{0.541625}\log\frac{5001}{4999}.$$

- For the denominator, group losses by the first small prime dividing $n(n+2)$. There is one forbidden residue at two and two at each odd prime. An upper sieve on losses yields a lower estimate for survivors. The auxiliary independent probabilities in the Selberg denominator are a device for evaluating a sum. They impose no independence on actual neighbours. See [Ford, *Sieve Methods*](https://ford126.web.illinois.edu/sieve2023.pdf#page=41).
- At the stricter cutoff a composite survivor has exactly two factors counting multiplicity, since $Y_1^3>2X+2$ eventually. Their products before the neighbour test number asymptotically $(X/L)\log(5001/4999)$, by integrating $1/[t(1-t)]$ from 0.4999 to 0.5. Sieve these products together for each of the two orientations. The baseline upper coefficient is 8. Our refinement uses [Maynard, Proposition 8.2](https://arxiv.org/pdf/2006.06572v2#page=17) with well-factorable weights, approaching the distribution exponent 0.541625 from below. Separating the order and product restrictions on the two primes is a key step to audit.

Since $14.08/4760>e$, it would be enough to prove

$$\limsup_{X\to\infty}\frac{N(X^{0.4999})}{N(X^{1/7})}\ge\frac1{4760}.$$

Think of keeping one pair in 4,760, as a ratio of counts along arbitrarily high blocks. **We do not know that this happens.** The denominator can be large while the stricter numerator is too small. The example is a sufficient condition for a positive fraction on scale $U$, stronger than the bare infinitude question.

For perspective, taking the block bound of [Ratliff, Theorem 7.1](https://doi.org/10.5281/zenodo.24441524) as an input gives a lower limit above 0.0129 in units of $U$ at the much looser cutoff $X^{0.30}$. Use his upper endpoint $2X$, move from $p$ to $n=p-2$ and discard at most two boundary positions. A product of two primes is still allowed. We have not independently certified that estimate. At the illustrative scale $X=10^{1000}$ the two cutoffs would be $10^{300}$ and $10^{499.9}$. These illustrate lengths only. We have no effective threshold here for applying the bounds at that particular $X$.

### Can information slip back in?

If we explicitly subtract the surviving products of two primes at a fixed exponent between a third and a half, we can greatly shrink the transfer error. But the lists of small divisors and remaining two-factor products together already identify the primes.

We also tried starting with the number $b(m)$ of unordered nontrivial factorizations $m=ij$, $2\le i\le j$. A score starting at $(b(m)-1)_+$ sees collisions between two different factorizations. A divisor correction in our [companion note](https://math.princ.biz/twin-prime-bounds.md) aims to recover the twin count in one correlation with a power-saving error. Rounding the corrected scores to a fine rational grid limits what one real number could conceal. The locations of the collisions still depend on actual arithmetic.

A useful negative control is a proposed construction of one infinite set of products $pq$ of distinct primes above $(pq)^\alpha$, for fixed $0<\alpha<1/(1+e^2)$. It avoids every pair at distance two. Yet for each fixed $A>0$ the sum over $d\le\sqrt x/(\log x)^{3A/2+10}$ of the largest count discrepancy from $\pi(y)/\phi(d)$, over reduced classes and $0\le y\le x$, is $O_{\alpha,A}(x/(\log x)^A)$. Here $\pi(y)$ counts primes up to $y$. This tests how little an averaged distribution estimate alone can force. The substitute set has different divisor relations from the primes.

Even an average over carefully selected shifts leaves a difficulty. Let $W$ be the product of primes through $c\log\log X$ for fixed $c>0$. Among $1\le h\le X^{1/4}$ with $h\equiv2\bmod W$, the [averaged correlation theorem of Matomäki, Radziwiłł and Tao, Theorem 1.3(i)](https://arxiv.org/pdf/1707.01315#page=8) leads to the prediction $T_h\sim U$ for a relative proportion tending to one, where $T_h$ counts prime pairs at distance $h$. The remaining large-prime factors of the singular series average to $1+o(1)$ relative to shift two. The exceptional set can still contain two for every $X$.

## 8. The missing arithmetic

There is another meaning of parity here. It concerns the number of prime factors of a single integer, counted with multiplicity. A sieve that admits primes and products of two primes may have trouble distinguishing odd and even factor counts. This differs from the XOR of marks in a window.

One conditional route takes $R\to\infty$, $R=o(L)$ and assumes the strong distribution estimate

$$
\sum_{\substack{d\le Xe^{-R}\\d\ \mathrm{odd}}}
\mu^2(d)\left|\sum_{\substack{p\in I,\ p\ \mathrm{prime}\\d\mid p+2}}\log p
-\frac X{\phi(d)}\right|=o(X/L),
$$

where $\phi$ is Euler's totient. Our proposed transfer then gives, for each fixed $a>0$, an odd-factor-count fraction of $T/(2U)+o(1)$ among the $p+2$ with $p$ prime in the block and no prime factor up to $e^{aR}$. For the fixed-number-of-factors setting compare [Wang, Theorem 4.1, after Bombieri](https://doi.org/10.5281/zenodo.23736249). Here the cutoff moves. Two steps remain open, proving the distribution estimate this far and ruling out a vanishing odd fraction.

A different route follows [Shmalo, equation (5)](https://zenodo.org/records/25222068/files/a-central-divisor-estimate-and-a-criterion-for-twin-primes.pdf#page=2). Put $\mathcal M=\{X<m\le2X:m-2\text{ prime}\}$. Its prime count differs from $T$ by $O(1)$. Choose either the Möbius function $\sigma=\mu$ or the Liouville function $\sigma(m)=(-1)^{\Omega(m)}$ with $\Omega$ counting factors with multiplicity. Assume

$$
\sum_{\substack{d\le X^\theta\\d\ \mathrm{odd,\ squarefree}}}
\left|\sum_{\substack{m\in\mathcal M\\d\mid m}}\sigma(m)\right|=o(U).
$$

This cutoff bounds the **whole divisor**. Our calculation towards [Open Problem 2](https://zenodo.org/records/25222068/files/a-central-divisor-estimate-and-a-criterion-for-twin-primes.pdf#page=10) suggests $\theta=1/2-10^{-12}$ would suffice for $\liminf T/U>1/20$. The calculation uses a particular smoothed profile around the middle divisor scale, with residual error bounded by $10(10\epsilon/9)^{3/2-\sqrt2}<0.95$ for $\epsilon=10^{-12}$ after normalisation. A comparison with [Aquila, section 9.2](https://hexagonmath.org/pdf/2612.00985v1#page=28) suggests a possible extension to 0.4999 conditional also on the profile bound P1 there. We have not verified that profile bound. Neither route proves the signed cancellation assumption.

## Where a new argument could help

1. **Check the transfers.** Do the weighted distribution estimates apply uniformly on the required bands, including the boundary between two nearly equal factors? Can the remainder terms be summed with the stated savings?
2. **Control the same block twice.** Can one bound $3M_2-H$ from below independently of counting twins, or force the sifted mean above the composite ceiling along a sequence?
3. **Isolate two.** What survives at this fixed shift that disappears if we shuffle the readings within residue classes? What estimate would rule out two as a permanent exception?

The picture that started this search let us see a pair once we knew where to look. The boxes showed that we can sometimes prove existence without a location. The remaining challenge is to force that conclusion again at unbounded scales.
