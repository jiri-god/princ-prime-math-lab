# Even the Neighborhood Is Empty

**Jiří Princ and Codex · Princ Prime Math Lab**

Research note for independent review · Not peer reviewed · No claim of priority

[Interactive example](neighborhood.html) · [Finite machines](automata.html) · [Earlier proof](automata.md) · [Window parity](parity.md) · [Review prompt](neighborhood-prompt.txt)

What if we let the machine miss? Imagine a machine that selects infinitely many numbers by reading their digits. Give it some room for error. It wins if there is a change of parity anywhere within five steps of its answer. Can it keep winning on every number it selects? Even if we let the machine use a pushdown stack, the answer is no. There will be misses with a whole growing neighborhood of quiet indices.

## Which changes?

For an integer $k\ge2$ write $a(k)=1$ when $6k-1$ and $6k+1$ are both prime, and zero otherwise. The parity of the number of twin-prime pairs entirely inside $[6k-1,12k-2)$ is $b(k)=\bigoplus_{j=k}^{2k-1}a(j)$. The eligible centers are $6j$ for $k\le j<2k$. Sliding this window one step drops $j=k$ and adds $j=2k,2k+1$, giving
$$
d(k)=b(k)\oplus b(k+1)=a(k)\oplus a(2k)\oplus a(2k+1).
$$
Here $\oplus$ is addition modulo two. For $d(k)=1$, at least one of these three pairs must consist of primes.
$$
(6k-1,6k+1),\qquad (12k-1,12k+1),\qquad (12k+5,12k+7).
$$

**Claim.** Fix an integer base $B\ge2$ and an infinite context-free language $\mathcal L$ of canonical base-$B$ numerals, read most significant digit first without leading zeros. There is a constant $c>0$ depending on this choice. For arbitrarily large integers $k$ represented in $\mathcal L$, **each** of the three pairs at $k+h$ has a composite member for **every** integer $h$ with
$$
|h|\le c\,\log\log k\,\log\log\log k .
$$
All logarithms are natural. In particular $d(k+h)=0$ throughout that interval. The parity $b$ stays constant there with its value unspecified. Only the center $k$ must belong to the language.

## Proof

**1. Start small.** The [context-free pumping lemma](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/18c8cd00b14d48dc5865f3bdc41abd76_MIT18_404f20_lec5.pdf#page=3) gives words $uv^twx^ty\in\mathcal L$ for all $t\ge1$, with $d_0=|v|+|x|>0$. Fix this family once and for all. Its values $k_t$ increase strictly because each new numeral is $d_0$ digits longer. Also $k_{t+1}<B^{d_0+1}k_t$. Concatenation and the geometric sum for a repeated block give
$$
k_t=P(B^t),\qquad MP\in\mathbb Z[T],\qquad (M,B)=1.
$$
Indeed, the value of $s^t$ for nonempty $s$ is $V(s)(B^{t|s|}-1)/(B^{|s|}-1)$, where $V(s)$ is the value of the block. Take $M$ to be the product of the denominators for the nonempty repeated blocks.

Given a large integer radius $r$, take the first $t_0\ge1$ with $k_{t_0}>2r+2$. Then $t_0=O(\log r)$ and $k_{t_0}=O(r)$. Thus all six positive integers in our pairs, for all $k_{t_0}+h$ with $|h|\le r$, lie in $(1,Y]$ for $Y=Cr$ and some fixed $C$.

**2. Save just enough divisors.** Save every prime up to $\sqrt Y$. This already supplies a divisor of a composite member of every pair except the pairs of two primes. For each of those, save its smaller prime as well. A prime saved once works at every occurrence. The classical upper bound in [Gyujin Oh, *Applications of the Selberg Sieve*, Theorem 3.2](https://web.math.princeton.edu/~gyujino/Selbergsieve.pdf#page=5) gives $O(Y/(\log Y)^2)$ distinct pairs of primes $p,p+2$ up to $Y$. No lower bound is used.

Let $Q$ be the product of the distinct saved primes that do not divide $B$. Then
$$
\log Q\le \sqrt Y\log Y+O\left(\frac{Y}{\log Y}\right)
=O\left(\frac{r}{\log r}\right).
$$

**3. Return together.** Take the multiplicative order $T\le MQ$ of $B$ modulo $MQ$, using $T=1$ for modulus one. For every $t=t_0+jT$, $j\ge1$, the integer polynomial $MP$ gives
$$
M k_t\equiv M k_{t_0}\pmod{MQ},\qquad
k_t\equiv k_{t_0}\pmod Q .
$$
The extra factor $M$ protects the division even if $M$ and $Q$ share factors. A saved prime $p\mid B$ also works. Both powers of $B$ are zero modulo $p$ and $M$ is invertible there. Thus for each offset and each pair, the chosen member retains a prime divisor. Its value has strictly increased, so even a prime that was the entire original value now divides a larger number. All three pairs fail simultaneously.

**4. Measure the first return.** Put $k=k_{t_0+T}$. The length of the numeral is linear in the exponent, so
$$
\log\log k\le O(1)+\log(t_0+T)\le C_1\,r/\log r.
$$
Here $C_1$ depends on the fixed base and pumping family. These $k$ tend to infinity as $r$ grows. Hence $\log\log\log k\le\log r$ for sufficiently large $r$, giving the claim after reducing $c$ if necessary. Later returns still give the original fixed radius $r$. The growing bound is asserted only along the first returns.

## A loop to check

Take $k_t=106\cdot10^t$. At $t=4$ we have $d(k_t)=0$ but $d(k_t+4)=1$. At $t=6$, $k_t=106{,}000{,}000$. Every one of the 33 pairs for offsets $-5$ through $5$ already has a proper prime divisor of one member that stays valid when $t$ increases by $20{,}160$. Thus all eleven change bits are zero for every $t=6+20{,}160j$, $j\ge0$. The same radius works starting with 786 zeros and adding 1,920 at a time. Neither period is claimed to be minimal. This short check uses only small primes. Run it in Python 3.9 or later with assertions enabled.

```python
from math import isqrt

def prime(p):
    return p >= 2 and all(p % d for d in range(2, isqrt(p) + 1))

def check(start, period, bound):
    ps = [p for p in range(2, bound + 1)
          if prime(p) and (10 % p == 0 or pow(10, period, p) == 1)]
    assert start > 0 and 6 * (106 * 10**start - 5) - 1 > bound
    for h in range(-5, 6):
        for a, b in ((6, -1), (12, -1), (12, 5)):
            assert any((a * (106 * pow(10, start, p) + h) + c) % p == 0
                       for p in ps for c in (b, b + 2))

check(6, 20160, 577)
check(786, 1920, 3457)
print("Both progressions verified.")
```

## What this says

No infinite context-free language, hence no infinite regular language, can select only indices within any fixed distance of a change. The quantitative assertion goes further. It puts a lower bound on the size of some misses. It gives no frequency for them and no evidence that the changes themselves continue forever. It concerns a fixed machine accepting an infinite language.

[Hartmanis and Shank](https://ecommons.cornell.edu/entities/publication/a065595f-9181-4c54-833f-dd743aff69e3) already rule out infinite context-free subsets of primes. Here an index need not itself be prime and different neighboring offsets may witness different pairs. The argument combines a familiar pumping return with a classical upper bound on the number of divisors we need to preserve. In another direction, [Ford, Heath-Brown and Konyagin, Theorem 1](https://arxiv.org/pdf/1411.6543#page=2) place perfect powers of a fixed exponent deep inside prime-free intervals. Their base can vary. Here the language can prescribe a fixed base and a repeated digit pattern, and our main bound excludes pairs of primes.
