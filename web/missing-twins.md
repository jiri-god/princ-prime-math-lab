# The Missing Twins

Princ Prime Math Lab · Educational research note · Version 1

[Reading view](missing-twins.html) · [Review prompt](missing-twins-prompt.txt) · [Python checker](data/missing-twins-check.py.txt)

## 1. What information can survive the loss of every pair?

Write \(P\) for the actual primes. For a set \(S\) of positive integers, let \(S(x;q,r)\) count its members at most \(x\) congruent to \(r\bmod q\). A pair in \(S\) means two members differing by 2. Call a position protected if it belongs to the explicit set \(D\) in Section 2. Preserving a position means preserving its membership, whether occupied or empty.

**Tail version.** For every prescribed finite cutoff \(L\) there is one infinite set \(S\) and a starting point \(X_0>L+2\) such that

- \(S\) agrees with \(P\) below \(X_0\) and at every protected position, including those above \(X_0\).
- Every pair in \(S\) lies entirely below \(X_0\).
- For every fixed positive integer \(q\), uniformly over its residues \(r\), as \(x\to\infty\),
  \[
  |S(x;q,r)-P(x;q,r)|=O_q(\log x/\log\log x).
  \]
  The implicit constant may also depend on the chosen initial segment.
- In every complete construction block, the number of moves is the smallest possible among pair-free replacements with the same number of marks in that block. One move removes one occupied position and fills one vacant position.

**No-pair version.** Take the same tail and leave the entire initial segment empty. Now there are no pairs anywhere and the same discrepancy estimate holds. Protection in this version applies only from \(X_0\) onward. A globally pair-free set could not keep both protected primes 5 and 7.

In particular the estimate concerns one set for all fixed moduli. It makes no uniform assertion for moduli growing with \(x\).

## 2. The protected positions

Protect the following integers. Parameters \(k,m\) start at 1.

1. The square-spiral turns \(k^2+1\) and \(k^2+k+1\).
2. The three families \(m(4m+3)\), \(m(4m-1)\) and \((m+1)(4m-1)\) near the poles of the [cocoon](neck.html#poles).
3. Every perfect power \(b^e\) with integers \(b,e\ge2\).
4. The following factorizable positions on both horizontal edges of the square spiral. For \(s\in\{3,-1\}\) and integer \(-m<j\le m\), take
   \[
   F_s(m,j)=4m^2+sm+1+j
   \quad\text{when}\quad s^2-16(j+1)\ \text{is a nonnegative square}.
   \]

For the last rule, the signed square root can be chosen congruent to \(s\bmod 8\), since the square is \(s^2\bmod16\). Write the root as \(s-8u\). Then \(j=-4u^2+su-1\) and
\[
 F_s(m,j)=(m+u)(4m+s-4u).
\]
Here \(m\ge1-j=4u^2-su+2\ge |u|+2\), so both factors exceed 1. The three pole families are likewise composite for \(m\ge2\). Thus at large positions the only protected primes can be turns. The consecutive gaps among the displayed turns are \(k\) and \(k+1\), so no sufficiently large pair of actual primes has two protected ends.

## 3. Capacity on a short block

Take \(X_0\equiv-1\bmod6\) sufficiently large. Starting at \(X=X_0\), use the half-open interval \([X,X+Y)\) with \(Y=6\lceil\log X\rceil\) and continue at \(X+Y\). Logarithms are natural. Each block contains complete cells \([n-1,n+5)\) with \(6\mid n\). Only the seats \(n-1,n+1\) can be prime. Seats in different cells are at least four apart, even across a block boundary.

Let \(W\) be the largest factorial at most \(\sqrt{\log Y}\). Eventually \(6\mid W\). For each center residue modulo \(W\) divisible by 6 there are at least \(\lfloor Y/W\rfloor\) cells, since successive centers differ by 6. This is at least \(Y/\sqrt{\log Y}-1\).

By the [Montgomery–Vaughan form of the Brun–Titchmarsh inequality, quoted as (6.10) by Carneiro, Milinovich and Soundararajan](https://arxiv.org/pdf/1708.04122#page=24), with arguments \(X-1,Y\), the number of primes in the entire block is
\[
 \pi(X+Y-1)-\pi(X-1)<2Y/\log Y .
\]
This form holds for both arguments greater than 1. There are also only \(O(Y/\log Y)\) protected positions in the entire block.

- Each of the five fixed quadratic sequences in rules 1 and 2 contributes \(O(1)\), since successive gaps near \(X\) are of order \(\sqrt X\).
- Every perfect power is a power with some prime exponent \(p\le\log_2(2X)\). For fixed \(p\ge2\), consecutive powers with lower member \(b^p\ge X\) differ by at least \(p b^{p-1}\ge2\sqrt X>Y\) eventually. There are \(O(\log X/\log\log X)=O(Y/\log Y)\) possible prime exponents by the same prime-count bound starting at 2.
- For rule 4 the edge ranges are inside the disjoint rings \(((2m-1)^2,(2m+1)^2]\), whose lengths near \(X\) are of order \(\sqrt X\). The block therefore meets at most two rings eventually. On each edge the discriminant runs through an interval of length at most \(16Y\). Such an interval contains \(O(\sqrt Y)\) distinct nonnegative squares, each giving at most one \(j\) on the edge. This fits the same budget.

Consequently even the smallest center class has room to discard **all** originally occupied or protected cells in that class and still have more vacant cells than pairs in the entire block. Indeed the total number discarded plus the total number of pairs is \(O(Y/\log Y)\), while the lower bound on each class divided by \(Y/\log Y\) tends to infinity. Choose \(X_0\) so these conditions hold on every subsequent block.

## 4. Rearrangement, optimality and the final incomplete block

Whenever both seats in a cell are prime, select an unprotected one. Move it to the same side of an originally empty cell without protected seats, using the same center residue modulo \(W\). Use a different destination cell each time. This preserves membership at every protected position and preserves the counts in every residue class modulo \(W\). All occupied cells now have a single member. No other prime in the block moves.

If the original block contained \(T\) pairs, those pairs were disjoint. Any pair-free replacement must delete at least one member of each. Equal cardinality requires as many additions. We attain the lower bound of \(T\) moves, or \(2T\) positions in the symmetric difference.

Fix \(q\). Eventually \(q\mid W\), since the factorial index tends to infinity. Every completed block from then on has exactly the original counts modulo \(q\). Earlier blocks and any initial change contribute a fixed constant. Within the last unfinished block both partial counts in each class lie between zero and the total number of original primes in that block. Their difference in absolute value is therefore at most \(2Y/\log Y=O(\log x/\log\log x)\). This proves the claimed bound. The tail has the same block totals as the primes. Since there are infinitely many primes, both versions give infinite sets.

## 5. A separate finite check

The [checker](data/missing-twins-check.py.txt) uses a fixed interval and modulus independent of the asymptotic choice of \(Y,W\). It sieves the integers from 100,001 through 120,001 inclusive. These are precisely the relevant seats for the 3,334 centers from 100,002 through 120,000 in steps of six, together with the intervening non-seats. The last three unused numbers of the last cell are outside the interval.

There are 1,709 primes and 200 pairs. The four rules protect 131 eligible seats, seven of them prime. The checker processes pairs in increasing center order, preferring to move the right seat if available. It uses the largest remaining empty, unprotected center in the same class modulo 210. In every class that needs a move, at least 17 spare cells remain after all moves. The first move sends 100,153 to 119,683, a change of 93 × 210. This leaves 100,151 alone at its original center. The checker compares all 210 counts, all protected membership bits, the complete pair lists and the symmetric difference. It finds 1,709 marks, no pairs and exactly 400 changed positions.

The finite example verifies a rearrangement with extra constraints. It does not determine an effective starting point for the infinite argument.

## 6. Limits

No integer changes its actual primality. The new sets contain artificial marks. The example separates information about single positions from the simultaneous occupancy of two neighbors. It does not resolve the twin prime conjecture. The [Fejér note](fejer.html) uses the explicit formula for the actual zeta function, which supplies the von Mangoldt weights. The rearranged sets have no such identity established here.

<a id="euler"></a>
## Appendix · What happens to the Euler product?

Consider either infinite set above. Treat each mark \(b\in S\) as an independent formal generator with size \(b\), in the sense of Beurling generalized primes. Products of equal numerical size count separately when their exponent vectors differ. For each fixed Dirichlet character \(\chi\) modulo \(q\), define in \(\Re s>1\)
\[
 Z_S(s,\chi)=\prod_{b\in S}(1-\chi(b)b^{-s})^{-1}.
\]
This product converges absolutely since \(S\) is a subset of the integers greater than one. For the trivial character modulo 1 the comparison function \(L(s,\chi)\) is \(\zeta(s)\).

**Consequence.** The quotient \(Z_S(s,\chi)/L(s,\chi)\), initially defined in \(\Re s>1\), extends to a holomorphic function without zeros throughout \(\Re s>0\). Thus the meromorphic continuation of \(Z_S\) has exactly the zeros and poles of the corresponding \(L\) in this open half-plane, with multiplicity. This includes the version with no pair of marks. No Riemann hypothesis is needed.

**Proof.** Cancel unchanged factors in the domain of absolute convergence. Each moved prime \(p\to b\) contributes
\[
 (1-\chi(p)p^{-s})/(1-\chi(b)b^{-s}).
\]
Except for finitely many moves, \(q\mid W\) so \(\chi(b)=\chi(p)\), and \(|b-p|=O(\log p)\) by the block length. On a compact set \(K\) of the open half-plane take \(\sigma=\min_{s\in K}\Re s>0\). For real \(t>1\) set
\[
 f_s(t)=\log(1-\chi(p)t^{-s})
       =-\sum_{h\ge1}\chi(p)^h t^{-hs}/h .
\]
This power series fixes the logarithm holomorphically in \(s\). On the segment between \(p\) and \(b\), eventually \(t\ge p/2\), and
\[
 |\partial_t f_s(t)|\le \frac{|s|t^{-1-\sigma}}{1-t^{-\sigma}}
 \le C_K p^{-1-\sigma}.
\]
Hence the paired logarithm \(f_s(p)-f_s(b)\) is \(O_K((\log p)p^{-1-\sigma})\). Even summing this bound over all integers \(p\ge2\) converges. Exponentiating the locally uniformly convergent sum gives a holomorphic, zero-free factor. The finitely many exceptional ratios and any factors \(1-\chi(p)p^{-s}\) from deleting the initial segment are holomorphic and nonzero there too. Multiplying this extension by the usual meromorphic continuation of \(L(s,\chi)\) gives the result.

Matching zeros and poles leaves the regular part undetermined. Writing the quotient as \(R\), the logarithmic derivatives differ by \(R'/R\), which is holomorphic here and may be nonzero. In the pair-free version the untwisted product differs from \(\zeta\) already in the coefficient at 2, which was deleted. No functional equation for \(Z_S\), equality of ordinary prime weights or transfer of the usual zeta explicit formula follows. The argument gives no assertion on \(\Re s=0\).

For a different construction involving Beurling zeta functions with prescribed zeros, see [Frederik Broucke, Section 6](https://journals.sns.it/index.php/annaliscienze/article/download/6843/2289/4170#page=19).

## Further reading and review

For related questions under different hypotheses, see Kevin Ford, [On Bombieri’s asymptotic sieve](https://ford126.web.illinois.edu/wwwpapers/asymsieve.pdf), on the distribution of weighted sequences in progressions, and Kevin Ford and James Maynard, [On the theory of prime producing sieves](https://arxiv.org/abs/2407.14368), on Type I and Type II estimates. Neither set of hypotheses is asserted here.

This educational note has not been peer reviewed. Independent checks of the capacity estimates, protected families and finite construction are welcome via [public GitHub Issues](https://github.com/jiri-god/princ-prime-math-lab/issues). Posting requires a GitHub account. Please omit personal information.
