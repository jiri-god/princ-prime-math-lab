# How often does a finite machine miss?

**Jiří Princ and Codex · Princ Prime Math Lab**

Research note · This note has not been peer reviewed · No claim of priority

[Interactive example](frequency.html) · [Earlier neighborhoods](neighborhood.html) · [Finite machines](automata.html) · [Window identity](parity.md) · [Review prompt](frequency-prompt.txt)

Imagine a machine that writes numbers by following a finite set of rules. You pick one of its outputs. It wins if there is a change in the twin-prime window bit within five steps of that number. Our earlier note showed that no infinite language of this kind can get every answer right. Here we count the misses. Every infinite regular language misses on a positive fraction of its outputs in the limit inferior. If the number of outputs grows exponentially with digit length, the fraction of misses tends to one. The same statements hold with five replaced by any fixed radius. [Earlier note on quiet neighborhoods](neighborhood.html)

## What counts as a miss?

For an integer $k\ge 2$, let $a(k)$ be one when $6k-1$ and $6k+1$ are both prime and zero otherwise. Let $b(k)$ be the parity of the number of twin-prime pairs entirely inside $[6k-1,12k-2)$. The change bit is
$$
d(k)=b(k)\oplus b(k+1)=a(k)\oplus a(2k)\oplus a(2k+1),
$$
where $\oplus$ is addition modulo two. For $d(k+h)=1$, at least one of the three pairs at indices $k+h$, $2(k+h)$ and $2(k+h)+1$ must consist of primes. We will force **all six individual endpoints** to be composite for every $|h|\le r$. In particular $d(k+h)=0$ throughout that neighborhood. The window bit $b$ stays constant across it and can have either value. [Definitions and earlier theorem](automata.md)

A numeral is canonical if it has no leading zero. Fix a base $B\ge 2$ and an infinite regular language $\mathcal L$ consisting of canonical numerals. It is the accepted language of a deterministic finite automaton (DFA). Write $A(N)$ for the number of words in $\mathcal L$ of length at most $N$. Count each such word once. This is equivalent to counting the selected indices below $B^N$.

**Theorem.** Fix any nonempty finite list of integer affine functions $F_j(k)=a_jk+b_j$ with $a_j>0$. Let $C(N)$ count the words of length at most $N$ in $\mathcal L$ at which every $F_j(k)$ is composite.

- For every infinite regular $\mathcal L$, $\liminf_{N\to\infty} C(N)/A(N)>0$.
- If $A(N)$ grows exponentially, then $C(N)/A(N)\to 1$.

For the window application take the affine functions
$$
6(k+h)\pm1,\qquad12(k+h)\pm1,\qquad12(k+h)+6\pm1
\qquad (|h|\le r).
$$
The radius is fixed before the limit in $N$. In this application we restrict to $k-r\ge2$, which removes only finitely many indices. The statements are about cumulative digit length. They make no assertion about every exact length, arbitrary real cutoffs, or a modulus growing with $N$.

## Proof of the positive fraction

Trim the DFA to states reachable from the start and able to reach an accepting state. An accepted path visits a chain of strongly connected components, or SCCs, which it never reenters after leaving. Record the chain, the particular edges crossing between components, and the endpoints of its internal path segments. Also record the last edge separately so that the last digit is fixed. There are finitely many such path patterns. A finite pattern class contributes at most finitely many words. In each infinite class take a fixed reference word of value $k_*$ large enough that every $F_j(k_*)>1$.

For each $j$ choose a prime divisor $p_j$ of $F_j(k_*)$. Let $q$ be the product of those distinct $p_j$ that are coprime to $B$ (use $q=1$ if there are none). If a word in the same class has value $k\equiv k_*\pmod q$, then the selected divisors coprime to $B$ still divide their forms. The remaining selected divisors divide $B$, and the fixed last digit gives the congruence modulo each of them. Once $k>k_*$, positivity of the slopes makes every divisor proper.

We turn any sufficiently long accepted word in the class into such a word by adding a bounded number of digits. If $[z]$ is the base-$B$ value of a digit block $z$, including any leading zero digits inside the block, its action on the incoming residue is
$$
T_z(x)=B^{|z|}x+[z]\pmod q.
$$
This is a permutation since $\gcd(B,q)=1$. Within one component let a variable segment $z$ run from $s$ to $t$. Choose a fixed path $r$ from $t$ back to $s$ inside that component and let $e$ be the reference segment from $s$ to $t$. The possible actions of loops at $s$ form a finite group of permutations. Inverses are realized by repeating a loop, since a permutation has finite order. For each action $g$ choose one fixed loop $c_g$ with action $g^{-1}$. Replace $z$ by $z r c_g e$, where $g=T_{zr}$. The first three blocks act as the identity before the reference segment $e$. The new path is accepted in the same class and its residue is the reference residue. The final digit has stayed fixed.

For this class the new length is at most the old length plus a constant. To recover a preimage, first split the result along the fixed SCC crossing edges and before the last edge. Each variable segment is then determined once its appended suffix $r c_g e$ is chosen. There are finitely many choices per component, independent of the word length. Thus the map has bounded multiplicity. There are finitely many classes, so for some constants $c>0$ and $D$
$$
 C(N+D)\ge c A(N)-O(1).
$$

For any fixed $D$, cumulative counts in a DFA satisfy $A(N+D)=O(A(N))$. For example, take $D_0$ to be the number of trimmed states. Each word of length between $N+1$ and $N+D$ has a prefix of length $N-D_0$. From the state reached by that prefix there is a fixed accepting completion of length at most $D_0$. The shortened accepted word recovers its prefix, and only boundedly many original suffixes had length at most $D+D_0$. Applying the resulting bound also at $N-D$ proves the positive lower fraction.

## Proof of the full fraction for exponential growth

We first establish the distribution of word values modulo **fixed** integers. In each branching SCC choose a state with two distinct outgoing internal edges. Determinism makes their first digits different. Complete each edge to a loop at that state and call their labels $u,v$. The loops $uv$ and $vu$ have the same length $\ell$ and different values. Write $\Delta_C=[vu]-[uv]\ne0$ for this component. Put
$$
D_{\mathcal L}=B\prod_{C\,\mathrm{branching}}|\Delta_C|.
$$
For each fixed $m\ge 2$ coprime to $D_{\mathcal L}$, we prove that the values of the words of length at most $N$ in an exponential language become uniform modulo $m$. Neither primality nor the affine functions enter this step.

**Equal-length paths fill every residue.** Work in one branching component. A path reading digit $d$ sends an incoming residue $x$ to $Bx+d\pmod m$. Take $J=(m-1)E$ consecutive slots for loops of length $\ell$ at the chosen state, where $E$ is the multiplicative order of $B^\ell$ modulo $m$. Begin with $uv$ in every slot. In the $m-1$ slots whose indices counted from the right are $0,E,\ldots,(m-2)E$, switching to $vu$ adds the same $\Delta_C$ to the outgoing residue. Switching any number from zero to $m-1$ therefore gives all residues. All these paths end at the same state and have the same length. A fixed prefix and suffix do not spoil the assertion, since the suffix multiplies differences by a unit modulo $m$.

**Count paths with a prescribed endpoint.** Let $H$ be the adjacency matrix within the component, counting labeled edges separately. If its Perron root is $\rho$ and $h$ is a positive right Perron vector, give each edge from $s$ to $t$ transition probability $h_t/(\rho h_s)$. The outgoing probabilities sum to one. All paths of a given length with the same start and endpoint now have the same probability, by cancellation of the intermediate weights.

Lift this Markov chain to states $(s,x)$, with $x$ a residue modulo $m$. The path construction above makes the lift irreducible and leaves the period unchanged. To see the period claim explicitly, take a fixed path from the starting state to the chosen loop state and reserve the $J\ell$ loop steps. For every sufficiently large admissible length from the starting state to the desired ending state, a suffix of the remaining length exists in the base component. Indeed, the reserved loops add a multiple of the base period, and in an irreducible finite graph all sufficiently large lengths in the admissible congruence class occur. The loops can prescribe the ending residue after any such suffix. Consequently the lifted cyclic classes are precisely the inverse images of the base cyclic classes.

If $\pi_s$ is a stationary probability of the base chain, then $\pi_s/m$ is stationary at $(s,x)$, since each digit sends the residue coordinate by a permutation. Apply the finite-state convergence theorem to the return chain on each cyclic class. Conditional on the underlying ending state, each ending residue tends to probability $1/m$ along the admissible lengths. The equal weights of paths identify this with uniform counting of labeled paths, even when the underlying chain is periodic. [Finite-chain periodicity and convergence, Levin, Peres and Wilmer](https://www.stat.berkeley.edu/~aldous/260-FMIE/Levin-Peres-Wilmer.pdf#page=24)

**Pass to the entire language.** Fix a large integer $K$. Accepted words having no internal segment of length at least $K$ in any branching component number only polynomially in $N$. There are finitely many component chains, the branching segments have bounded length, and in a nonbranching component the start and length determine the internal path. Exponential growth makes this part negligible. For every other word choose its first long branching segment. Group words by component chain, segment lengths, crossing edges, endpoints and the exact prefix and suffix outside the chosen segment. In each group only the chosen segment varies. Its residue error tends uniformly to zero as $K\to\infty$, since there are finitely many components, endpoints, and residues for this fixed $m$. Taking $N\to\infty$ first and then $K\to\infty$ proves the uniform modular distribution. [Regular-language growth, Krieger, Rampersad and Shallit](https://arxiv.org/abs/0711.4990)

**Apply a fixed finite sieve.** Fix one affine form $F(k)=ak+b$. Choose $m$ to be the product of any finite collection $\mathcal P$ of primes that do not divide $aD_{\mathcal L}$. For the window forms it suffices to exclude primes dividing $6D_{\mathcal L}$. Each selected prime forbids exactly one class of $k$, except that $F(k)$ can equal that prime at a single index. These finitely many indices have relative fraction zero. The Chinese remainder theorem and uniformity modulo $m$ give
$$
 \limsup_{N\to\infty}\frac{\#\{w\in\mathcal L:|w|\le N,\ F([w])\text{ prime}\}}{A(N)}
 \le \prod_{p\in\mathcal P}(1-1/p).
$$
The reciprocal of the product over all primes up to $Y$ is at least the harmonic sum up to $Y$, by expanding the finite Euler product. Omitting finitely many primes changes this bound by a fixed factor, so the product over allowed primes can be made arbitrarily small. A union bound over the fixed list of affine forms proves the second claim. The limit in word length is always taken with $m$ fixed.

## Examples and scope

The decimal language $1060^t$, meaning the digits $106$ followed by $t$ zeros, is regular with only linear cumulative growth. For $k_t=106\cdot10^t$, one finds at $t=4$ the factors $97\mid(6k_t-1)$, $7\mid(12k_t+1)$ and $5\mid(12k_t+5)$. They recur for $t\equiv4\pmod{96}$, so $d(k_t)=0$ on at least this fraction of the exponents. The example illustrates a fixed return only. [Exact decimal example and checker](automata.md)

The decimal language formed by concatenating blocks $13$ and $31$ has $2^j$ words at length $2j$. The block difference is $18$. Modulo $77$ the equal-length mixing argument applies. The exact largest relative discrepancy $\max_x|77C_x/2^j-1|$ is about $0.561$ at $j=32$, $5.06\cdot10^{-5}$ at $j=256$, and $1.28\cdot10^{-9}$ at $j=512$. Counting just a few digit lengths can give a misleading picture. These words are all odd, illustrating why the theorem excludes primes dividing the base. For any fixed $r$, the relative fraction of outputs with even one prime endpoint in the window test tends to zero.

Hartmanis and Shank established that the prime numerals have no infinite context-free sublanguage. Dubbe studies the state complexity of recognizing the primes up to a finite numerical cutoff. Our question concerns the relative frequency of failures of a prescribed finite list of tests inside a language. [Hartmanis and Shank, 1968](https://ecommons.cornell.edu/entities/publication/a065595f-9181-4c54-833f-dd743aff69e3) · [Dubbe, 2025](https://arxiv.org/abs/2409.04314)

Residue distribution for missing-digit sets goes back to Erdős, Mauduit and Sárközy. Saavedra-Araya's Markov-chain treatment also covers certain multiplicatively invariant sets with sofic restrictions, with a Markov hypothesis in Theorem 4.9 and a dimension dichotomy for transitive sofic subshifts in Theorem C. The proof here uses an explicit sufficient condition for fixed moduli in arbitrary exponential DFA languages, including reducible and periodic ones, under the stated length sampling. More quantitative distribution theorems for particular digit sets address different sampling regimes. [Erdős, Mauduit and Sárközy, 1998](https://www.sciencedirect.com/science/article/pii/S0022314X98922296) · [Saavedra-Araya, 2026](https://doi.org/10.1017/etds.2025.10256)

Maynard's work on restricted digits shows that some exponential digit languages contain infinitely many primes. Zero relative fraction is compatible with that conclusion. Ford, Konyagin, Maynard, Pomerance and Tao study long gaps in sifted sets and strings of composite polynomial values on the unrestricted integer line. The issue here is whether the centers of quiet neighborhoods can be confined to a prescribed language. [Maynard, 2019](https://doi.org/10.1007/s00222-019-00865-6) · [Ford et al., 2021](https://doi.org/10.4171/JEMS/1020)

The proof neither establishes a rate uniform in growing moduli nor settles zero relative frequency of success in every polynomial-growth regular language. The conclusions are compatible with finitely or infinitely many twin primes. No information about the Riemann hypothesis is used.

### Separate question on growing radius

The [Growing radius appendix](growing-radius.md) considers selected indices in an infinite context-free language. It gives no frequency estimate for growing neighborhoods. It is a draft for independent review and has not been peer reviewed.

### Reproduce the residue example

Use Python 3. The counts and the numerator of the maximum discrepancy are exact integers. Only the final division is rounded.

```python
counts = [1] + [0] * 76
for j in range(1, 513):
    new = [0] * 77
    for residue, count in enumerate(counts):
        for block in (13, 31):
            new[(100 * residue + block) % 77] += count
    counts = new
    if j in (32, 256, 512):
        deviation = max(abs(77 * count - 2**j) for count in counts)
        print(j, deviation / 2**j)
```
