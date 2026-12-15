# Finite machines and the parity of twin-prime windows

**Jiří Princ and Codex · Princ Prime Math Lab**

Research note for independent review · Not peer reviewed · No claim of priority

[Interactive example](automata.html) · [Previous note on parity](parity.md) · [Review prompt](automata-prompt.txt) · [Next note on neighborhoods](neighborhood.md)

## 1. Which indices can a machine select?

For each integer $k\ge2$ write $a(k)=1$ if both $6k-1$ and $6k+1$ are prime, and $a(k)=0$ otherwise. Let $b(k)$ be the parity of the number of twin-prime pairs entirely inside $[6k-1,12k-2)$. Put $d(k)=b(k)\oplus b(k+1)$, where $\oplus$ is addition modulo two. Since the window covers the centers $6j$ for $k\le j<2k$, we have
$$
 b(k)=\bigoplus_{j=k}^{2k-1}a(j),\qquad
 d(k)=a(k)\oplus a(2k)\oplus a(2k+1).
$$
A change is an index in $S=\{k\ge2:d(k)=1\}$. This is a question about **changes of the window bit**. The set of indices at which the window bit itself equals one is a different object.

**Theorem.** Fix any integer base $B\ge2$. The set of canonical base-$B$ numerals of $S$ contains no infinite context-free language. In particular it contains no infinite regular language.

Canonical numerals are read most significant digit first without leading zeros. A regular language is a set of words recognized by a finite automaton. Every regular language is context-free, and a context-free language can also use the memory of one pushdown stack. The theorem rules out a recognizer that accepts infinitely many distinct indices and never gives a false positive, even if it may miss some or most changes. It places no such restriction on arbitrary algorithms with growing workspace.

## 2. A loop we can test

Write $k_t=106\cdot10^t$. Each of the following three pairs contributes one bit to $d(k)$.

| $t$ | $k_t$ | $6k\pm1$ | $12k\pm1$ | $12k+6\pm1$ | $d(k_t)$ |
|---:|---:|---:|---:|---:|---:|
| 0 | 106 | 0 | 0 | 1 | 1 |
| 1 | 1060 | 1 | 0 | 0 | 1 |
| 2 | 10600 | 1 | 0 | 0 | 1 |
| 3 | 106000 | 0 | 1 | 0 | 1 |
| 4 | 1060000 | 0 | 0 | 0 | 0 |

At $t=4$ we can exhibit one composite member of each pair:
$$
 6359999=97\cdot65567,\qquad
 12720001=7\cdot1817143,\qquad
 12720005=5\cdot2544001.
$$
Since $10^{96}\equiv1$ modulo both 97 and 7, and $12k_t+5$ remains divisible by five, the same three proper divisors force $d(k_t)=0$ for every $t=4+96j$, $j\ge0$. This proves a recurring obstruction along one decimal pattern. A finite automaton could easily count up to four. The general argument must handle every possible loop.

The following Python 3.9+ code checks the displayed finite data using trial division. The modular calculation justifies the infinite progression.

~~~python
from math import isqrt

def prime(n):
    return n >= 2 and all(n % p for p in range(2, isqrt(n) + 1))

for t in range(5):
    k = 106 * 10**t
    hits = tuple(int(prime(m-1) and prime(m+1))
                 for m in (6*k, 12*k, 12*k+6))
    print(t, k, hits, sum(hits) % 2)

assert (6*k-1, 12*k+1, 12*k+5) == (97*65567, 7*1817143, 5*2544001)
assert pow(10, 96, 97) == pow(10, 96, 7) == 1
~~~

## 3. Proof for every base

If $d(k)=1$, at least one of the pairs
$$
 (6k-1,6k+1),\quad (12k-1,12k+1),\quad (12k+5,12k+7)
$$
consists of primes. We prove the stronger obstruction for the union defined by this necessary condition. We cannot simply assume a single pair works throughout an infinite language.

**Repeating digit blocks.** Suppose an infinite context-free language of canonical numerals is contained in the union. Apply the [pumping lemma](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/18c8cd00b14d48dc5865f3bdc41abd76_MIT18_404f20_lec5.pdf#page=3) to a sufficiently long word. It gives words
$$
 u v^t w x^t y,\qquad t=1,2,\ldots,
$$
all in the language, with $|v|+|x|>0$. For a regular language one loop already suffices and $x$ may be empty. Write $[s]$ for the value of a digit block $s$, allowing leading zeros inside the block, and set $[\emptyset]=0$. Concatenation gives $[rs]=[r]B^{|s|}+[s]$. For any nonempty block $s$,
$$
 [s^t]=[s]\frac{(B^t)^{|s|}-1}{B^{|s|}-1}.
$$
By these identities the value $k_t$ of the whole word has the form $P(B^t)$ with $P$ a rational polynomial. Take a positive common denominator $M$ given by the product of $B^{|s|}-1$ over the nonempty repeated blocks. Then $\gcd(B,M)=1$. No empty block contributes a denominator. The canonical numerals have strictly increasing lengths, so $k_t\to\infty$.

**A usable divisor for each pair.** In each pair choose one of the two integer linear forms $L_i(k)=a_i k+c_i$ so that $L_i(P(0))\ne0$. At most one choice in each pair can fail because the two constants differ by two. The polynomial $R_i(T)=M L_i(P(T))$ has integer coefficients and nonzero constant term. For every prime $p\mid B$, once $t$ exceeds the exponent of $p$ in $R_i(0)$,
$$
 v_p(L_i(k_t))=v_p(R_i(B^t))=v_p(R_i(0)).
$$
Indeed $R_i(B^t)-R_i(0)$ is divisible by $p^t$, and $p$ does not divide $M$. The part of $L_i(k_t)$ supported on primes dividing $B$ is now constant. Take a single $t_0$ so large that each of the three growing forms exceeds its own constant part. Choose a prime divisor $q_i$ of each $L_i(k_{t_0})$ with $q_i\nmid B$. The $q_i$ need not be distinct.

**A simultaneous return.** The base $B$ is a unit modulo $M q_1 q_2 q_3$. Let $r>0$ be a period of its powers modulo that product. For every $t=t_0+jr$, $j\ge1$, the congruence for $B^t$ persists under the integer polynomial $MP$. Dividing by $M$ gives $k_t\equiv k_{t_0}\pmod{q_i}$ for all three indices. Including the factor $M$ in the modulus makes this step valid even when $q_i\mid M$. At every sufficiently late return, $L_i(k_t)>q_i$ and $q_i\mid L_i(k_t)$ simultaneously. Each pair then has a composite member, contradicting membership in the union. This proves the theorem.

## 4. Automatic sequences and a formal series

First, infinitely many twin primes are equivalent to infinitely many changes. Here is the short argument from [One bit at a time](parity.md). Only the pairs $(3,5)$ and $(5,7)$ precede the indexing by $k\ge2$. An index with remainder 1 or 4 modulo five cannot be a hit. For any other remainder, precisely one of $2k,2k+1$ survives that same test. If changes ceased, any later hit would force a hit at its surviving child. The possible remainder transitions are $3\to2\to0$, $2\to0$ and $0\to0$. Thus the index reaches a multiple $u$ of five and thereafter doubles. For some $s>0$ we have $2^s\equiv1\pmod{6u-1}$, so $6\cdot2^su-1$ is a larger multiple of $6u-1$, a contradiction. Conversely, finitely many twin primes leave every sufficiently late window empty.

Set $b(0)=b(1)=d(0)=d(1)=0$ to give full sequences. A binary sequence is $B$-automatic if a finite automaton can output its bit upon reading the base-$B$ numeral of the index. This is equivalent to regularity of the canonical numerals of its one positions. Thus in **each** integer base $B\ge2$,
$$
 d\text{ is } B\text{-automatic}
 \quad\Longleftrightarrow\quad
 \text{there are finitely many twin primes}
 \quad\Longleftrightarrow\quad
 b\text{ is }B\text{-automatic}.
$$
Indeed, a regular change language must be finite by the theorem. Finitely many twin primes give two eventually zero sequences. Finally, automaticity of $b$ implies that of $d$. To see closure under a shift by one, reverse the input language, read from the least significant digit and add one with a single carry bit. Simulate the reversed-language recognizer on the sum digits, appending a final carry if necessary. Restrict to reversed canonical inputs and reverse again. Regular languages are closed under reversal, intersection and symmetric difference, giving the XOR. Any finite initial corrections preserve regularity.

Over the two-element field $\mathbb F_2$ put
$$
 B_*(z)=\sum_{k\ge0} b(k) z^k,\qquad
 D_*(z)=\sum_{k\ge0} d(k) z^k.
$$
By [Christol’s theorem](https://www.numdam.org/item/BSMF_1980__108__401_0/), a formal series with coefficients in this field is algebraic over $\mathbb F_2(z)$ exactly when its coefficients are 2-automatic. If there are finitely many twin primes, both series are polynomials. If there are infinitely many, both are transcendental over $\mathbb F_2(z)$. These statements concern formal series, with no numerical convergence assumption. The proof does not establish which case holds.

## Context and scope

Hartmanis and Shank’s [On the Recognition of Primes by Automata](https://ecommons.cornell.edu/entities/publication/a065595f-9181-4c54-833f-dd743aff69e3) (1968) treats an infinite subset of primes. Here the index $k$ need not be prime, and the witnessing pair may change from word to word. The simultaneous return handles all three pairs. For pumping see Michael Sipser’s [MIT lecture 5](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/18c8cd00b14d48dc5865f3bdc41abd76_MIT18_404f20_lec5.pdf#page=3). For the algebraic criterion see G. Christol, T. Kamae, M. Mendès France and G. Rauzy, [*Suites algébriques, automates et substitutions*](https://www.numdam.org/item/BSMF_1980__108__401_0/) (1980), Theorem 1.

The proof concerns the support of $d$, even when a machine is allowed to ignore genuine changes. The claim about $b$ is about computing the **entire** sequence. No analogous assertion about all infinite sublanguages of the one positions of $b$ is needed or claimed. A separate proof of transcendence of either series would prove infinitude. That step remains open.
