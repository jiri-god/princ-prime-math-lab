# Princ Prime Math Lab

An interactive gallery about number spirals, the Riemann zeta function, and sieves for twin-prime candidates. The Ulam and Sacks spirals give the same numbers different positions. Several exhibits trace what happens when we compare those positions and project the differences into new coordinates.

[Visit the gallery](https://math.princ.biz/) · [Read the exhibit guide](https://math.princ.biz/guide.html)

## Find an exhibit

The [home page](https://math.princ.biz/#cocoon) opens on the interactive Cocoon. From there you can [see two primes that each read 11111 in their own base](https://math.princ.biz/x56.html) or [ask three zeta zeros about 23 and 25](https://math.princ.biz/prime-tests.html). The article links to the preprint and its downloadable certificate.

Use [PUSS](https://math.princ.biz/#space) to measure distances. Browse [Primes](https://math.princ.biz/guide.html#primes), [Zeta](https://math.princ.biz/guide.html#zeta) or [Research](https://math.princ.biz/guide.html#papers) in the guide. The same article appears in all three lists.

[Sculptures](https://math.princ.biz/sculpture-gallery.html) opens with Julia sets. **Browse all** shows 25 starting points across ten exhibits. Switch between **Free** and **Original** to compare the same input from the same angle. Gallery links keep your lens. A clean address opens Free. For an Original link, put `?lens=original` before the fragment, as in [Basilica](https://math.princ.biz/sculpture-gallery.html?lens=original#basilica).

Try ×8 and Glass in the [Mandelbulb](web/mandelbulb.html) to see one fold through another. Then try [Seahorse](web/mandelbrot.html#seahorse) in Mandelbrot or cut through a [disk](web/shapes-studio.html#disk) and a [sphere](web/solids.html#sphere). The [measurement tool](web/shapes.html) keeps the original PUSS metric. Choose **Another one** for a new tip. With session storage available, the gallery shares a shuffled set of 20 tips in the same tab and keeps the exhibit row in place as you follow a link.

## Run locally

Download or clone this repository. Open `web/index.html` directly in a modern browser. Keep the entire `web/` directory together. The exhibits have no build step and use local scripts and data, so they also work from `file://` without an internet connection. External references need an internet connection when opened.

- **PUSS** embeds the two-dimensional complex plane into four bounded coordinates. Its viewer displays the first three, and its calculator compares the plane, projected, and four-coordinate distances.
- **Princ’s Wrapped Cocoon** rotates and tilts normalized Ulam–Sacks differences. Toggle primes to see which points remain when composite numbers are hidden.
- **Zeta Shell** bends a sampled zeta landscape around an open shell in Original. Free twists that surface. Compare raw and unfolded gaps between the first 202 positive zeros, or examine the same zero inputs in PUSS.
- [Dirichlet in PUSS](web/dirichlet.html) traces ζ, L modulo three and β on a shared clock. Compare the two L-functions with Align and Right angle in the complex plane.
- [From a plane to a volume](web/geometry.html) adds a third PUSS input. Compare surface and corner areas, then try the [2/π shortcut](web/geometry.html#shortcuts). The [draft proofs](web/geometry.md) and [review prompt](web/geometry-prompt.txt) accompany a numerical check. Run `python3 web/data/geometry-check.py.txt` with Python 3.9+ and assertions enabled.
- [Arithmetic & Integration](web/arithmetic.html) adds the addresses of 2 and 3, compares quaternion products and measures a growing box. See the [mathematical note](web/arithmetic.md), [review prompt](web/arithmetic-prompt.txt) and [Python 3 checker](web/data/arithmetic-check.py.txt).
- [Shapes in PUSS](web/shapes.html) compares 3D and 4D chords with a traced boundary. The [distance guide](web/puss.html#distances) explains intrinsic distance on the full surface.
- **Princ’s 4Layer Colander** demonstrates four shifts that cover the twin-candidate wheel through 13. Passing that sieve is a divisibility guarantee, and primality requires separate verification.
- [Fejér](https://math.princ.biz/fejer.html) studies whether a finite sum over zeta zeros can certify a specified pair. The [invitation to review the argument](https://math.princ.biz/fejer.html#review) links to the [Markdown note](web/fejer.md) and [AI review prompt](web/fejer-prompt.txt).
- **Projections** opens with Zero resonance. Use the horizontal selector for [planar rotation](https://math.princ.biz/projections.html#planar), [prime and composite chords](https://math.princ.biz/projections.html#circles), [zero winding](https://math.princ.biz/projections.html#zeros) and the two wave views. Arrow keys move focus, Home and End reach the first and last views, and Enter opens a view.
- [Zero resonance](https://math.princ.biz/resonance.html) puts 300,000 zeta zeros on the cocoon. Turn individual points and vary the lighting to reveal stars with twelve or fourteen rays.
- [Prime Bloom](web/prime-bloom.html) starts from a polar plot independent of PUSS. Free bends the same lights and stems. Press Play to watch 1,000 lights form at 7,919 and grow to 2,000 at 17,389. Color and height encode the gap from the preceding prime. The last two lights are twin primes.
- Prime waves colors integer positions by finite sums over zeros. Compare the [prime scores](https://math.princ.biz/wave.html#primes) and [twin centers](https://math.princ.biz/wave.html#twins) with independent sieve results.

## Research

[The Search for Infinitely Many Twin Primes](web/twin-prime-search.html) follows the question from spirals and finite tests to sieve estimates. Compare four actual pairs, then read the [full account](web/twin-prime-search.md), [brightness bounds](web/twin-prime-bounds.md) and [review prompt](web/twin-prime-search-prompt.txt). The [Python check](web/data/twin-prime-search-check.py) covers numerical steps. The working arguments are open for review and leave the conjecture unresolved.

[Surface density](https://math.princ.biz/#surface-density) compares the share of points and the area of each limiting shell. See the [20 million check](https://math.princ.biz/neck.html#surface-density) and [four-coordinate interpretation](https://math.princ.biz/puss.html#surface-density).

[Prime neighbors in PUSS](https://math.princ.biz/puss.html#prime-neighbors) gives the sharp closed-ball radius that guarantees another prime around every prime on the σ = ½ slice. The extremal distance is between 2 and 3,527. The same section explains how many primes lie near sufficiently large integers for a fixed positive radius. To check the finite bounds with NumPy, SciPy and python-flint, run `python3 web/data/puss-neighbors-check.py.txt` with assertions enabled.

[A Fejér window for twin primes](https://math.princ.biz/fejer.html) gives a separate weighted test for a specified center divisible by six and at least 30. See the [five interval checks](https://math.princ.biz/fejer.html#checks) for numerical examples. The [bound checker](web/data/fejer-check.py.txt) requires Python 3 and `python-flint`. Run `python3 web/data/fejer-check.py.txt` with assertions enabled to reproduce the bounds. It checks the arithmetic bounds and constants. Reproducing the spectral examples needs a separate calculation. Viewing the note requires no Python installation.

[Prime tests from zeta zeros](web/prime-tests.html) presents two criteria for independent review. One counts prime neighbors of a positive multiple of six. The other tests one odd integer from 3 onward. See the [definitions](web/prime-tests.md), [proofs](web/prime-tests-proof.pdf) and [review prompt](web/prime-tests-prompt.txt). Extract the [Arb certificate](web/H308-Arb-certificate.zip) and run `python3 -B verify.py` from the extracted directory with Python 3.10+ and `python-flint`. This checks 2,177 finite inputs. The larger ranges rely on the analytic proofs.

[Five weights and a mirror](web/diagonal.html) compares quadratic interpolation with a weighted combination of shifted sums over zeta zeros. See the [derivation](web/diagonal.md) and [review prompt](web/diagonal-prompt.txt). Run `python3 web/data/diagonal-check.py.txt` with python-flint and assertions enabled for the interval check of the weights. This check uses no zero data.

[One shifted product](web/shifted.html) estimates a smooth count of twin primes. [A sparse wheel](web/sparse.html) asks how high in the zeta zeros one must go to test a single number. Both are unreviewed research notes. The [block proof](web/shifted.md) and [pointwise proof](web/sparse.md) use the full complex zeros, without assuming RH. For arithmetic checks of the [block estimates](web/data/shifted.csv) and [wheel scores](web/data/sparse.csv), run `python3 web/data/shifted-sparse-check.py.txt` with Python 3.9+ and assertions enabled. The checker uses no external packages and does not regenerate the spectral data.

[One bit at a time](web/parity.html) reconstructs individual twin-prime indicators from the parity of interval counts. The [full proof](web/parity.md) gives a finite forward procedure and a counting equivalence. Neither proves infinitude. See the [review prompt](web/parity-prompt.txt). Run the [checker](web/data/parity-check.py.txt) locally with Python 3.9+ using `python3 web/data/parity-check.py.txt`. A separate optional check accepts a local OEIS A088018 table via `--oeis b088018.txt`.

[Finite machines](web/automata.html) explores the indices where twin-prime window parity changes. The [full proof and Python example](web/automata.md) cover the obstruction for context-free languages and the consequence of Christol’s theorem. The statement leaves the twin-prime conjecture open. See the [review prompt](web/automata-prompt.txt).

[Even the Neighborhood Is Empty](web/neighborhood.html) extends the question to nearby indices. Inspect all 33 pairs for eleven offsets, then read the [growing-radius proof and Python checks](web/neighborhood.md) or use the [review prompt](web/neighborhood-prompt.txt).

[How often does a finite machine miss?](web/frequency.html) counts misses at a fixed radius by cumulative digit length. Compare remainders for words built from 13 and 31, then try the [proof and Python example](web/frequency.md) and [review prompt](web/frequency-prompt.txt).

## Projection navigation

The view list lives in `web/projection-nav.js`. Each entry pairs a title with a local URL. Reuse the navigation container, stylesheet and script on a new projection page. Views with the same page use fragment links. Opening `projections.html` without a fragment sends visitors straight to `resonance.html`. Pages load their own numerical data only.

## Data and checks

[PUSS specification](web/puss.md) gives the exact coordinate map, its inverse and metric, and standard-library Python checks. The [build prompt](web/puss-prompt.txt) can be copied into an assistant or used independently of the website. The [neck exhibit](web/neck.html) explains how the inner cocoon closes and where it meets the outer surface.

The exhibits include their finite inputs, formulas, and sample limits. `web/grid.js` and `web/strip-data.js` hold the zeta surface samples, where the stored magnitude channel is `abs(zeta)/(1+abs(zeta))` and phase is in radians. `web/projections.js` includes the 500 positive ordinates used in its winding view. `web/resonance-data.js` stores the first 300,000 ordinates rounded to eight decimals as Base64-encoded little-endian 32-bit differences in units of 10⁻⁸, starting from zero. `web/data/wave-data.js` contains the separate Prime waves data. The critical-line zeros can be compared with the [LMFDB zero catalogue](https://www.lmfdb.org/zeros/zeta/).

The Layers exhibit includes downloadable CSV counts, JSON certificates for finite cover bounds, and a standard-library verification script. From the repository directory, run `python3 web/data/layers-verify.py`. Add `--counts` to repeat the two million-candidate runs. Timing tables describe a particular benchmark and should be read alongside the method and hardware caveats in the exhibit.

The [small sieve](web/layers.html#small-sieve) reads open intervals from `web/layers-check.js`, a script wrapper around `layers-check.json` for offline use. For an independent check, unpack [layers-check.zip](web/layers-check.zip) and run `python3 -B verify.py` there with Python 3.10+ and `python-flint`. The two side scores apply only to the 97 distinct centers selected by the small sieve. The [preprint](web/prime-tests.html#verify) addresses the count test.

[Project X56](web/x56.html) shows two generalized repunit primes with 53,000 and 69,000 decimal digits. The [digits, proofs and Python verifiers](web/x56.html#numbers) let you check each number independently. Both entries were [awaiting T5K verification](https://t5k.org/primes/status.php?hours=0) on December 15, 2026.

### Mandelbulb sample

The [Mandelbulb](web/mandelbulb.html) uses the [White–Nylander spherical power](https://mathworld.wolfram.com/Mandelbulb.html). From zero, raise the vector to the eighth power and add the sample point. Stop on exceeding radius 2 or after 16 steps. Surviving the test leaves later escape possible.

For each of N = 96 and 288, sample [−1.2, 1.2]³ on (2N + 1)³ nodes including both endpoints. On each axis filter the surviving bits with weights (1, 2, 1) and keep every other node. Set the boundary of this coarser cube to zero. The surface crosses edges at density 31.5 out of 64. Motion uses the smaller grid. The fine mesh contains 1,364,936 triangles before cutting.

Each `web/data/mandelbulb-N.js` carries a base64-encoded gzip stream. Its first (N + 1)³ uncompressed bytes are densities in y, z, x order with x fastest. For each node with an axial neighbor across the threshold, one further byte in the same order gives local shading. To reproduce it, average densities divided by 64 in zero-padded cubes with half-widths round(Nr) for r = 0.015, 0.035, 0.075 and 0.16. Weight the means by 0.09, 0.21, 0.33 and 0.37, multiply the sum by 127 and round to the nearest byte. Shading does not affect the mesh.

Use a browser with gzip support in `DecompressionStream`. The two data files load only in this exhibit. [The renderer](web/mandelbulb.js) uses the CPU and a depth buffer. Try Glass at [×8](https://math.princ.biz/mandelbulb.html#glass-8) or [×12](https://math.princ.biz/mandelbulb.html#glass-12). It reveals one additional surface beyond a gap of 2.4% of the framing radius. Its tint and the gold section are visual aids.

## Page metadata and release checks

Give every new canonical exhibit a link from the [guide](web/guide.html) and [llms.txt](web/llms.txt), and add its URL to [the sitemap](web/sitemap.xml). Use the root URL for the homepage. In-page views share their page’s canonical address. The legacy redirect from `vrstvy.html` points to Layers.

Use a distinct title and description, a 1200 × 630 PNG or JPEG under `web/share/` and an accurate text alternative. Keep Open Graph, the large Twitter card and JSON-LD consistent with the visible page. For articles, show the author and first publication date. Change `dateModified` only for substantive edits. Match the review status to the article. Describe linked numerical downloads and source code under their respective licenses.

Run both offline checks from the repository root with Python 3.9 or later. They use only the standard library.

```sh
python3 scripts/check-metadata.py
python3 scripts/check-guide.py
```

The second check compares the guide, its structured data, article links and downloadable files with the local pages and `llms.txt`. Also open the site in a browser to check visibility, keyboard access and interactive views. With JavaScript disabled, follow the link from the home page to the prime tests and open the PDF and ZIP links.

After deployment, run `python3 scripts/check-metadata.py --live` from the released checkout. It compares the published pages, previews, discovery files and linked data and code against their local bytes. A match verifies the files served by the site. Search engines and social platforms control indexing and preview caches.

## Sources

The gallery credits [Stein, Ulam & Wells (1964)](https://doi.org/10.2307/2312588) for the square spiral, [Robert Sacks](https://www.numberspiral.com/) for the round number spiral, and the [NIST DLMF](https://dlmf.nist.gov/25.10) for mathematical background on zeta zeros. The exhibits link to further sources for zero spacings, modular covers, and primality tests. The finite visualizations and experiments do not establish the Riemann hypothesis or the twin prime conjecture.

## License and citation

See [LICENSE](LICENSE) for reuse by material. Project code and scripts are under the MIT License. Original prose, explanations, proofs, and visuals are under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The project's own computed data, including data embedded in scripts, are dedicated under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The logo and visual identity are reserved. Third-party material keeps its own terms.

For reused text or visuals, a suggested credit is **Princ Prime Math Lab by jiri-god** with a link to [math.princ.biz](https://math.princ.biz/) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). State any edits you made. Citing CC0 data is welcome and optional.

To cite the project, use [CITATION.cff](CITATION.cff) or credit **jiri-god. _Princ Prime Math Lab_.** Include the [repository URL](https://github.com/jiri-god/princ-prime-math-lab) and, for reproducible work, the commit you used.
