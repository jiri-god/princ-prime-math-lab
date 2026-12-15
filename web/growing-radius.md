# A growing radius for quiet twin-prime windows

**Jiří Princ and Codex · Princ Prime Math Lab**

Technical draft for independent review · Not peer reviewed · No claim of priority

[Back to Note 10](frequency.html) · [Fixed-radius proof](frequency.md)

This argument is unconditional. The statement concerns the change bit $d$ of the twin-prime window. It does not need a lower bound for the number of twin primes. [Window definitions](automata.md) · [Earlier quiet-neighborhood result](neighborhood.html)

**Theorem.** Fix a base $B\ge2$ and an infinite context-free language of canonical base-$B$ numerals. Along an unbounded sequence of its indices $k$, one has $d(k+h)=0$ for every integer $h$ with
$$
 |h|\le c\frac{\log\log k\,(\log\log\log k)^3}
 {(\log\log\log\log k)^2},
$$
where $c>0$ can depend on the language and base. Each of the three candidate twin pairs defining $d(k+h)$ has at least one composite endpoint. We make no density claim for these growing neighborhoods.

## Return to a reference index

The context-free pumping lemma supplies a family of words $u v^t x y^t z$, $t\ge 0$, with at least one of $v,y$ nonempty. The corresponding integers $k_t$ can be written $P(B^t)$ for a fixed rational polynomial $P$, by summing the geometric series for each nonempty repeated block. The denominators of these sums divide products of $B^d-1$, where $d$ are the lengths of those blocks, so some fixed $M$ coprime to $B$ satisfies $MP\in\mathbb Z[T]$. The words remain canonical and their lengths increase by the fixed positive number $|v|+|y|$. Thus $k_t$ is strictly increasing with bounded consecutive ratio, and $\log k_t\asymp t$. [Context-free pumping lemma, MIT 18.404J, Lecture 5](https://ocw.mit.edu/courses/18-404j-theory-of-computation-fall-2020/18c8cd00b14d48dc5865f3bdc41abd76_MIT18_404f20_lec5.pdf#page=3)

For a large integer radius $R$, let $t_0\ge1$ be the first exponent with $k_{t_0}>2R+2$. The three pairs at each $k_{t_0}+h$, $|h|\le R$, have all endpoints in $(1,Y]$ with $Y\asymp R$. For each pair that already has a composite endpoint choose one prime divisor of that endpoint no greater than $\sqrt Y$. If it is a twin-prime pair, choose one of the two prime endpoints itself as divisor. We will retain the freedom to choose which endpoint.

Let $T$ be a common multiple of $\operatorname{ord}_{M^2}(B)$ and of $s-1$ for all selected primes $s$ not dividing $BM$. Interpret the order modulo 1 as 1. For $s\nmid BM$, Fermat's theorem and the order modulo $M^2$ give $B^{t_0+T}\equiv B^{t_0}\pmod{Ms}$. If $s\mid M$, use $Ms\mid M^2$. If $s\mid B$, both powers vanish modulo $s$ and $M$ is invertible there. Evaluating $MP$ proves $k_{t_0+T}\equiv k_{t_0}\pmod s$ in all cases. For the index $k_{t_0+T}$, each chosen divisor is now proper, since every endpoint increases. It remains to bound the required period.

## Choose the cheaper endpoint

Set $Z=Y/(\log Y)^4$. Take a least common multiple of the required moduli for $T$. The contribution of primes $q\le Z$ to $\log T$ is at most $\pi(Z)\log Y=O(Z)$, apart from the fixed factor for $M$. This handles the chosen divisors from composite endpoints because $\sqrt Y<Z$ eventually. For reference twin primes $p,p+2$, we may charge either $p-1$ or $p+1$. If one of these has all prime factors at most $Z$, choose that one. Only the twin pairs for which both have a large factor still incur a cost of at most $\log Y$ each.

For such a twin pair write $p-1=aq,\ p+1=bq'$, with $q,q'>Z$ prime and $a,b\ll(\log Y)^4$. Both $a,b$ are even, and $\gcd(a,b)=2$ since any common factor divides two. For fixed $a,b$, the congruences $p\equiv 1\pmod a$ and $p\equiv-1\pmod b$ put $p$ in one class modulo $ab/2$. In its progression coordinate the four linear forms
$$
 p,\qquad p+2,\qquad (p-1)/a,\qquad (p+1)/b
$$
must all be prime. At each prime $\ell\nmid6ab$, their roots correspond to $0,-2,1,-1$ in the $p$-coordinate, so they are distinct. All four values exceed $D=\lfloor Y^{1/30}\rfloor$ for any solution under consideration and large $Y$.

## Uniform upper sieve

For clarity, a sieve with an explicit range suffices. Use squarefree sieve indices $d\le D$ coprime to $6ab$. A squarefree modulus $d$ has $\nu(d)=4^{\omega(d)}$ forbidden classes for the product of the four forms. The count divisible by $d$ in the progression coordinate is $L\nu(d)/d+O(\nu(d))$ for a coordinate interval of length $L=O(Y/(ab)+1)$. With the Selberg quadratic majorant, the main term is $L/G(D)$, where
$$
 G(D)=\sum_{\substack{d\le D,\ d\ \mathrm{squarefree}\$d,6ab)=1}}
 \prod_{\ell\mid d}\frac{4}{\ell-4}.
$$
In fact, write $f(d)=d/\nu(d)$ and $f_1(d)=\prod_{\ell\mid d}(f(\ell)-1)$. With $[d,e]=\operatorname{lcm}(d,e)$, use $1/f([d,e])=f(\gcd(d,e))/(f(d)f(e))$ and $f(g)=\sum_{j\mid g}f_1(j)$ to diagonalize the main quadratic form. The choice $\sum_{d:\,j\mid d}\lambda_d/f(d)=\mu(j)/(f_1(j)G(D))$ yields $\lambda_1=1$ and value $1/G(D)$. Inverting gives $|\lambda_d|\le f(d)/f_1(d)=\prod_{\ell\mid d}\ell/(\ell-4)\le d$, since all used primes are at least five. The square majorizes the indicator of surviving. Its error is $O(D^6)$, since there are at most $D^2$ terms, each with $|\lambda_d\lambda_e|\le D^2$ and $\nu([d,e])\le D^2$. [Elkies, The Selberg sieve and some applications](https://people.math.harvard.edu/~elkies/M229.22/sieve.pdf)

A lower bound for the denominator follows directly. Group the product of four harmonic sums up to $D^{1/4}$ by the radical of the product of the four summation indices. Each radical is at most $D$. The harmonic contribution at a prime $\ell$ appearing in the radical is at most $(1-1/\ell)^{-4}-1\le 4/(\ell-4)$. The last inequality follows from $(1-x)^4\ge1-4x$. Restricting the four indices to be coprime to $6ab$ gives
$$
 G(D)\ge\left(\sum_{\substack{u\le D^{1/4}\$u,6ab)=1}}\frac1u\right)^4
 \gg \left(\frac{\varphi(6ab)}{6ab}\log Y\right)^4.
$$
Indeed, splitting an integer into its part supported on the prime divisors of $6ab$ and its coprime part gives $\sum_{v\le U}1/v\le (6ab/\varphi(6ab))\sum_{u\le U,(u,6ab)=1}1/u$.

Consequently the number of heavy pairs for fixed $a,b$ is
$$
 O\left(\frac{Y}{ab(\log Y)^4}
       \left(\frac{6ab}{\varphi(6ab)}\right)^4 + D^6+1\right).
$$
To sum, use $6ab/\varphi(6ab)\le 3(a/\varphi(a))(b/\varphi(b))$ and $\sum_{a\le A}(a/\varphi(a))^4/a=O(\log(2A))$. The latter follows by writing $(a/\varphi(a))^4$ as a sum over squarefree divisors $d$ with local factors $(1-1/\ell)^{-4}-1=O(1/\ell)$. The factors of the resulting Euler product after division by $d$ are $1+O(1/\ell^2)$. The summed sieve error $O((\log Y)^8(D^6+1))$ is smaller than the main bound. There are thus $O(Y(\log\log Y)^2/(\log Y)^4)$ heavy pairs.

## Convert the period to the radius

Adding the cost of the large-prime factors, the small-prime contribution and the fixed factor for $M$ gives
$$
 \log T=O\left(\frac{Y(\log\log Y)^2}{(\log Y)^3}\right)
       =O\left(\frac{R(\log\log R)^2}{(\log R)^3}\right).
$$
At the chosen return $k=k_{t_0+T}$, the bounds $t_0=O(\log R)$ and $\log k=O(t_0+T)$ give the same upper bound for $\log\log k$. The function $R(\log\log R)^2/(\log R)^3$ is eventually increasing, with inverse order $s(\log s)^3/(\log\log s)^2$. Substituting $s=\log\log k$ gives the stated radius. Since $k>2R+2$ at each return, increasing $R$ gives unbounded indices.

The construction permits different endpoint choices at different reference pairs. It supplies explicit proper divisors at the returned index and gives neither a practical search cost nor a lower bound on the number of changes elsewhere. The sieve is used only for an upper bound on the period cost.
