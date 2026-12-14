# Recovering twin primes from the parity of interval counts

**Jiří Princ and Codex**

Princ Prime Math Lab · 14 December 2026

Research note · Not peer reviewed

**Abstract.** Suppose a table gives just one bit for each integer $k\ge2$. The bit records whether the number of twin-prime pairs entirely inside $[6k-1,12k-2)$ is odd. We show how to recover from this table whether $6k-1$ and $6k+1$ are both prime. The decoder follows a unique sequence of indices selected modulo five. An elementary divisibility argument guarantees a finite stopping point. Infinitely many twin primes exist if and only if the bits change infinitely often, or equivalently if infinitely many bits are one. We also relate the number of changes to the number of twin primes with an absolute error of order $K/\log^4 K$. This gives an equivalence of counting asymptotics with a factor of three. None of these implications establishes that the table keeps changing.

## 1. What one bit records

Write $\mathbb P$ for the primes and, for $k\ge2$, put
$$
a(k)=\mathbf 1_{\mathbb P}(6k-1)\mathbf 1_{\mathbb P}(6k+1).
$$
A **hit** means $a(k)=1$. This indexing omits the pairs $(3,5)$ and $(5,7)$. Every later twin-prime pair has midpoint divisible by six, since its members are odd and one of three consecutive integers is divisible by three.

Let $A(k)$ count the pairs with both members in $[6k-1,12k-2)$. This is entry $6k-1$ of OEIS A088018 [1]. Its convention includes the upper endpoint, which here is even and greater than two. Set
$$
b(k)=A(k)\bmod 2,\qquad d(k)=b(k)\oplus b(k+1),
$$
where $\oplus$ denotes addition modulo two, with values in $\{0,1\}$. Directly from the endpoints,
$$
A(k)=\sum_{j=k}^{2k-1}a(j),\qquad
A(k+1)-A(k)=a(2k)+a(2k+1)-a(k).
$$
A move to the next window drops one possible midpoint and introduces two. Why should its parity tell us which of three positions was occupied?

## 2. A unique successor

The primes beside a midpoint $6k$ are larger than five. Since $6k\equiv k\pmod 5$, either residue $1$ or $4$ forces one member to be composite. Call the other residues *admissible* here, solely with respect to five.

| $k\bmod 5$ | $2k\bmod 5$ | $(2k+1)\bmod 5$ | Admissible successor $f(k)$ |
|---:|---:|---:|---:|
| 0 | 0 | 1 | $2k$ |
| 2 | 4 | 0 | $2k+1$ |
| 3 | 1 | 2 | $2k+1$ |

**Theorem 1 (finite reconstruction).** If $k$ is inadmissible, then $a(k)=0$. Otherwise put $v_0=k$ and $v_{i+1}=f(v_i)$. A finite index $s$ at which a proper divisor certifies $a(v_s)=0$ always exists. At any such stopping point,
$$
a(k)=\bigoplus_{i=0}^{s-1}d(v_i).
$$
The empty sum equals zero.

**Proof.** At every admissible index $v$, one of the two incoming positions is forbidden. The window identity therefore gives
$$
d(v)=a(v)\oplus a(f(v)).
$$
This holds even when $a(v)=0$. Adding these equations along the path leaves $a(k)\oplus a(v_s)$.

The residue transitions are $3\to2\to0$, $2\to0$ and $0\to0$. Within two steps the path reaches an index $u$ divisible by five. All subsequent indices are $2^t u$. Let $p$ be any prime factor of $6u-1$. It is odd. Fermat's little theorem implies
$$
2^{(p-1)/2}\equiv 1\ \text{or}\ -1\pmod p.
$$
Since $6u\equiv1\pmod p$, one of $6\cdot 2^{(p-1)/2}u\pm1$ is divisible by $p$. Both are strictly larger than $6u-1\ge p$. This supplies the required proper divisor. One can even dispense with factoring by iterating the powers of two modulo $6u-1$ until they return to one. The earlier stopping test may use any proper divisor. $\square$

The pure doubling part of a run of hits is a *bitwin chain* [2]. The first one or two steps in the table need not be doublings.

### A worked example

Start at $k=2$. The path runs through $2,5,10,20$. At $20$ the lower member is $119=7\cdot17$, so the decoder stops. The following entries can be checked directly in [1].

| $v$ | $A(v)$ | $A(v+1)$ | $b(v)$ | $b(v+1)$ | $d(v)$ |
|---:|---:|---:|---:|---:|---:|
| 2 | 2 | 2 | 0 | 0 | 0 |
| 5 | 2 | 2 | 0 | 0 | 0 |
| 10 | 4 | 3 | 0 | 1 | 1 |

The two rightmost parity columns before $d(v)$ suffice. Their three changes give $0\oplus0\oplus1=1$. The recovered pair is $(11,13)$. Even the first two comparisons together would have missed it.

**When two new pairs cancel.** At $k=16$, the departing pair would be $(95,97)$. The index is inadmissible because $5$ divides $95$. Both incoming indices are hits. They give $(191,193)$ at $32$ and $(197,199)$ at $33$. Thus $A(16)=5$ rises to $A(17)=7$, yet both bits are one and $d(16)=0$. This is why the decoder checks admissibility before using the successor rule.

**Corollary 2.** The following statements are equivalent.

1. There are infinitely many twin-prime pairs.
2. The sequence $b(k)$ changes value infinitely often.
3. The value $b(k)=1$ occurs infinitely often.

**Proof.** If the changes stop, all $d(v)$ vanish beyond a fixed index. Every path from that point moves forward, so Theorem 1 forces all later $a(k)$ to vanish. Infinitely many changes force infinitely many ones. Finitely many twin-prime pairs would leave every sufficiently late window empty. $\square$

The conclusion depends on arithmetic. For arbitrary marks at the indices $2^t$ and $3\cdot2^t$, $t\ge0$, every interval $[k,2k)$ with $k\ge3$ contains exactly one mark of each kind. Its parity is always zero. The corollary also uses the family of **all** integer starts $k\ge2$. It makes no assertion about sampling only powers of two.

## 3. Counting changes

For integral $K\ge2$ write
$$
T(K)=\sum_{k=2}^K a(k),\qquad D(K)=\sum_{k=2}^K d(k).
$$
Set both counts equal to zero at 0 and 1. Let $E(K)$ count the $k$ in this range for which at least two of $a(k),a(2k),a(2k+1)$ are one.

**Theorem 3.** We have
$$
D(K)=T(K)+T(2K+1)-2-2E(K),
\qquad E(K)\ll K/(\log K)^4.
$$
Consequently, for each fixed $c>0$,
$$
T(K)\sim c\,\frac K{(\log K)^2}
\quad\Longleftrightarrow\quad
D(K)\sim 3c\,\frac K{(\log K)^2}.
$$
Logarithms are natural. The index $K$ measures midpoints up to $6K$.

**Proof of the identity.** The parity of three bits equals their ordinary sum minus two if at least two are one, and equals their sum otherwise. This includes the case of three ones. The two incoming indices cover $4,\ldots,2K+1$ once each. The two omitted terms are $a(2)=a(3)=1$, giving the constant $-2$. In particular, if $O(K)$ counts the ones in $b(2),\ldots,b(K)$, then $2O(K+1)\ge D(K)$, since each one borders at most two changes.

### Bounding simultaneous hits

Each index counted by $E(K)$ contributes to at least one of three choices of two pairs among
$$
(6k-1,6k+1),\qquad (12k-1,12k+1),\qquad (12k+5,12k+7).
$$
Fix a choice and let $F(k)$ be the product of its four linear forms. Their rational roots are distinct. Exclude a fixed finite set of primes containing the primes up to four, divisors of leading coefficients and divisors of the nonzero determinants of pairs of forms. For all remaining *good* primes, $F$ has exactly four distinct roots modulo $p$.

Here are details of the upper-bound sieve, following the quadratic method in [3]. Put $z=K^{1/10}$. In the sieve sums below use only squarefree positive integers with good prime factors, including 1. For such integers define multiplicative functions by
$$
g(p)=4/p,\qquad h(p)=g(p)/(1-g(p)),\qquad
G(z)=\sum_{d\le z}h(d).
$$
The Chinese remainder theorem gives $K g(d)+O(4^{\omega(d)})$ indices $1\le k\le K$ with $d\mid F(k)$, where $\omega(d)$ counts distinct prime factors.

For $l\le z$ choose weights by the triangular system
$$
y_l=\sum_{\substack{d\le z\\ l\mid d}}\lambda_d g(d)
=\frac{\mu(l)h(l)}{G(z)}.
$$
Here $\mu$ is the Möbius function. Inversion gives $\lambda_d g(d)=\sum_{d\mid l,\ l\le z}\mu(l/d)y_l$, so $\lambda_1=1$ and $|\lambda_d|\le1/g(d)\le d$. Whenever $F(k)$ has no good prime divisor up to $z$, the square
$$
\left(\sum_{\substack{d\le z\\ d\mid F(k)}}\lambda_d\right)^2
$$
equals one. It is nonnegative elsewhere. On summation, the coefficient of $K$ is
$$
\sum_{d,e\le z}\lambda_d\lambda_e\,g(\operatorname{lcm}(d,e))
=\sum_{l\le z} y_l^2/h(l)=1/G(z).
$$
Indeed, the factor multiplying $g(d)g(e)$ is $1/g(\gcd(d,e))=\sum_{l\mid\gcd(d,e)}1/h(l)$. The total remainder is $O(z^6)$, since $4^{\omega(\operatorname{lcm}(d,e))}\le de$ and $|\lambda_d\lambda_e|\le de$.

To bound $G(z)$ from below take $y=z^{1/16}$. The finite product over good primes $p\le y$ of $1+h(p)=(1-4/p)^{-1}$ is at least a constant times $(\log y)^4$. This follows from $1-4/p\le(1-1/p)^4$ and the fact that the product of $(1-1/p)^{-1}$ over **all** primes up to $y$ includes the harmonic sum up to $y$. Omitting finitely many primes costs a fixed factor.

Normalize the expanded product into a probability distribution with masses proportional to $h(d)$. The probability that $p\mid d$ is $g(p)$, so
$$
\mathbb E\log d=\sum_{\substack{p\le y\\p\ {\rm good}}}g(p)\log p
\le 8\log y=\tfrac12\log z.
$$
For the inequality use $\sum_{p\le y}\lfloor y/p\rfloor\log p\le\log(\lfloor y\rfloor!)\le y\log y$ and $\lfloor y/p\rfloor\ge y/(2p)$. At least half the mass has $d\le z$ by Markov's inequality. Thus $G(z)\gg(\log z)^4$.

The sieve may remove a true prime value equal to a sieving prime. This affects at most $O(z)$ indices, since every form is increasing. Adding this term and summing over the three choices gives
$$
E(K)\ll K/(\log K)^4+z^6+z\ll K/(\log K)^4.
$$

### Inverting the count

The forward asymptotic follows by substitution. In the reverse direction take $K=\lfloor X/2\rfloor$ in the identity. The endpoint $2K+1$ differs from integral $X$ by at most one. Iteration gives
$$
T(X)=\sum_{j\ge1}(-1)^{j-1}D(\lfloor X/2^j\rfloor)
+O\!\left(\frac{X}{(\log X)^4}\right).
$$
The sum is finite. Endpoint errors cost $O(\log X)$ in all. For arguments at least $\sqrt X$ the sieve errors sum geometrically, and for smaller arguments the trivial bounds cost $O(\sqrt X)$ altogether.

If $D(K)\sim dK/(\log K)^2$ with $d>0$, divide by $X/(\log X)^2$. Above the cutoff $\sqrt X$, the normalized terms have absolute values bounded by a fixed multiple of $2^{-j}$. Each fixed term tends to $(-1)^{j-1}d\,2^{-j}$ and the smaller arguments contribute $o(1)$. The geometric series sums to $d/3$, proving the converse. $\square$

This is an absolute error estimate. It can exceed the count of an exceptionally sparse set of pairs. Corollary 2 uses exact recovery and so remains valid in that case.

## 4. Cost of this forward procedure

A path of $s$ steps requires at most $2s$ parity entries. Their largest index in the sequence $b$ is at most $2^s(k+1)$, since $v_{i+1}+1\le2(v_i+1)$. Theorem 1 gives the crude worst-case bound $s\le2+3u-1$ with $u\le4k+3$. Thus a finite reconstruction may require entries far beyond the original index. A finite table may leave some queries undecided.

One can also bound the density of long paths using only small divisors. Fix an integer $t\ge5$. At the doubling stage, check the positions $2^i u$ for $0\le i<t$ against all primes $5\le p\le t$. In an asymptotic density calculation with $t$ fixed, we may discard the finitely many $u$ where an endpoint can equal such a prime. For arbitrary positive integers $u$ the density passing these tests is
$$
R(t)=\prod_{5\le p\le t}\left(1-\frac{\nu_p}{p}\right),
\qquad
\nu_p=\#\{\pm2^i\bmod p:0\le i<t\}.
$$
Indeed the forbidden residues of $u$ are $\pm(6\cdot2^i)^{-1}$ modulo $p$, and the Chinese remainder theorem multiplies survival fractions. Restricting to the three admissible starting classes of $k$ changes the bound by at most a fixed factor. On each class the map $k\mapsto u$ is affine with slope 1, 2 or 4, and $5\mid u$. The factor at five is then omitted and each map is invertible modulo every other tested prime.

For completeness,
$$
R(t)\le\exp\!\left(-c_0\sqrt t/\log t\right)
$$
for some absolute $c_0>0$ and all sufficiently large $t$. By the prime number theorem [4] there are $(1/2+o(1))t/\log t$ primes in $[t/2,t]$. Those for which the order of two is at most $\sqrt t/3$ divide $\prod_{i\le\sqrt t/3}(2^i-1)$, whose logarithm is at most $((\log 2)/18+o(1))t$. Dividing by $\log(t/2)$ bounds their number. There remain $\gg t/\log t$ primes with $\nu_p\ge\sqrt t/3$. Taking the product over these primes suffices.

This estimates the density of inputs lacking a small-divisor stopping point in the first $t$ doubling positions. The starting range tends to infinity **before** $t$ grows. The estimate gives no uniform running-time guarantee for finite tables. It also excludes the cost of constructing the table.

## 5. Reproducible checks and open questions

The accompanying [Python checker](data/parity-check.py.txt) uses the standard library. Save it as `check.py` and run it with Python 3.9 or later.

~~~sh
python3 check.py
python3 check.py --oeis b088018.txt
~~~

The first run constructs a parity table locally by sieving and compares the decoder with direct primality tests. For $2\le k\le100000$ the expected totals are $T(100000)=5329$, $T(200001)=9597$, $E(100000)=462$ and $D(100000)=14000$. With trial divisors up to 97 the largest number of comparisons along a path in this test is five. The largest request is for $b(924001)$, corresponding to index $6\cdot924001-1=5544005$ of A088018. These values come from the local sieve.

The optional second check reads the [A088018 table](https://oeis.org/A088018/b088018.txt) from a local file. It uses only parity, the initial test modulo five, and proper divisors 7, 11 or 13 at strict descendants. With the first 10,000 rows it resolves all 99 queries for $2\le k\le100$, including 25 hits. Extending to $2\le k\le1665$ gives 1,354 resolved cases and 310 undecided. The table runs out before the decoder can certify those remaining cases. The program reports missing entries separately from disagreements.

Can the changes be shown to continue indefinitely using information independent of the twin-prime indicators? This question retains the full difficulty of the twin-prime conjecture. The present argument supplies neither a proof of that conjecture nor a speed advantage over testing two given integers.

## References and scope

This note makes no claim of priority. The references identify the underlying sequence, related prime chains and standard tools. Independent checks of the indexing, the stopping rule and the uniformity of the sieve estimates are welcome.

1. OEIS Foundation, [A088018, number of twin-prime pairs between $n$ and $2n$, inclusive](https://oeis.org/A088018). Both primes must belong to the interval.
2. Eric W. Weisstein, [Bitwin Chain](https://mathworld.wolfram.com/BitwinChain.html), MathWorld. See also [OEIS A066388](https://oeis.org/A066388) for centers giving the first doubling.
3. Noam D. Elkies, [The Selberg (quadratic) sieve and some applications](https://people.math.harvard.edu/~elkies/M229.22/sieve.pdf#page=2), Math 229, pp. 1–3. Section 3 above gives the details needed here.
4. NIST Digital Library of Mathematical Functions, [§27.2(i), equation 27.2.3](https://dlmf.nist.gov/27.2.E3), prime number theorem.
