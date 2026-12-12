"use strict";

(() => {
  const ZERO_ORDINATES = [14.134725141734695,21.022039638771556,25.01085758014569,30.424876125859512,32.93506158773919,37.586178158825675,40.9187190121475,43.327073280915,48.00515088116716,49.7738324776723,52.970321477714464,56.44624769706339,59.34704400260235,60.83177852460981,65.1125440480816,67.07981052949417,69.54640171117398,72.0671576744819,75.70469069908393,77.1448400688748,79.33737502024937,82.91038085408603,84.73549298051705,87.42527461312523,88.80911120763446,92.49189927055849,94.65134404051989,95.87063422824531,98.83119421819369,101.31785100573138,103.72553804047834,105.44662305232609,107.1686111842764,111.02953554316967,111.87465917699264,114.32022091545271,116.22668032085755,118.79078286597621,121.37012500242065,122.94682929355258,124.25681855434577,127.5166838795965,129.57870419995606,131.08768853093267,133.4977372029976,134.75650975337388,138.11604205453344,139.7362089521214,141.12370740402113,143.11184580762063,146.0009824867655,147.42276534255961,150.05352042078488,150.92525761224147,153.0246938111989,156.11290929423788,157.59759181759406,158.8499881714205,161.18896413759603,163.030709687182,165.5370691879004,167.1844399781745,169.09451541556882,169.9119764794117,173.41153651959155,174.75419152336573,176.44143429771043,178.37740777609997,179.916484020257,182.20707848436646,184.8744678483875,185.59878367770747,187.22892258350186,189.41615865601693,192.0266563607138,193.0797266038457,195.26539667952923,196.87648184095832,198.01530967625192,201.2647519437038,202.49359451414054,204.18967180310455,205.3946972021633,207.90625888780622,209.57650971685626,211.6908625953653,213.34791935971268,214.54704478349143,216.1695385082637,219.0675963490214,220.714918839314,221.43070555469333,224.00700025460432,224.9833246695823,227.4214442796793,229.33741330552536,231.25018870049917,231.98723525318024,233.6934041789083,236.5242296658162,237.7698204809252,239.55547757332764,241.04915779621658,242.8232719342226,244.07089849707816,247.1369900748975,248.10199006014847,249.5736896447072,251.014947795016,253.06998674799948,255.30625645491403,256.38071369443446,258.6104394915314,259.874406989678,260.8050845045969,263.57389390487015,265.55785183887633,266.6149737815011,267.92191508282406,269.9704490239976,271.494055641645,273.4596091884033,275.58749264934386,276.4520495031329,278.25074352984194,279.22925092774517,282.4651147650521,283.2111857332339,284.83596398090475,286.6674453630029,287.9119205014222,289.5798549292188,291.8462913290674,293.5584341393563,294.9653696192655,295.57325487895827,297.97927706194344,299.8403260537213,301.64932546219416,302.6967495896069,304.8643713408573,305.7289126020368,307.2194961281701,310.1094631467019,311.165141530356,312.4278011806009,313.9852857311589,315.47561608947575,317.7348059423702,318.8531042563166,321.1601343091136,322.14455867248296,323.4669695575121,324.8628660517396,327.44390126190547,329.03307168048093,329.9532397282339,331.4744675826634,333.64537852486984,334.2113548332444,336.84185042839067,338.3399928508066,339.85821672536355,341.04226111104657,342.0548775103636,344.6617029402523,346.34787056600993,347.2726775844205,349.31626087069617,350.4084193491921,351.87864902535927,353.4889004887188,356.0175749772649,357.1513022520396,357.95268510163226,359.74375495311443,361.28936169580464,363.33133057897385,364.736024114089,366.2127102883313,367.9935754817403,368.96843809573437,370.050919212106,373.06192837211285,373.86487391090856,375.82591276673935,376.32409223066804,378.4366802499655,379.87297534653237,381.4844686171865,383.44352944953647,384.95611681486366,385.86130084597426,387.222890222388,388.84612835423223,391.45608356363806,392.2450833395191,393.427743844434,395.5828700109937,396.3818542225922,397.9187362096142,399.9851198761949,401.8392286005332,402.86191776388614,404.236441800208,405.13438745990993,407.5814603868962,408.9472455023511,410.51386919336665,411.9722678042788,413.26273607018504,415.01880975515513,415.4552149962946,418.3877057895348,419.8613648181523,420.6438276250418,422.07671005882673,423.7165796274818,425.06988249446135,427.2088250840746,428.12791407661666,430.3287454309386,431.3013069307036,432.1386417345886,433.88921848092724,436.16100643264696,437.5816981676686,438.6217386562722,439.91844221437066,441.68319920118904,442.90454630260945,444.31933627755916,446.8606226964295,447.4417041944933,449.1485456850233,450.1269457803135,451.4033084453888,453.9867378066779,454.9746837686168,456.32842668924604,457.903893064103,459.513415281106,460.08794442217584,462.06536727488253,464.05728691054827,465.6715392113711,466.5702869308262,467.43904621026167,469.53600455911203,470.77365547810166,472.7991746619088,473.8352323451397,475.6003393693758,476.7690152374845,478.07526376667096,478.9421815346348,481.8303393762866,482.8347827909824,483.8514272124825,485.539148129356,486.52871826165125,488.38056709001745,489.66176157795616,491.398821593663,493.3144415817853,493.9579978053695,495.3588288221313,496.4296962157591,498.58078242968656,500.3090849416905,501.6044469651455,502.27627032711825,504.49977331342774,505.41523174224443,506.46415270952355,508.8007003364678,510.26422794367284,511.5622897003746,512.6231445314074,513.6689855554737,515.4350571672994,517.5896685724674,518.2342231475501,520.1063104117233,521.525193449492,522.4566961777302,523.9605308920159,525.0773856872796,527.9036416012724,528.4062138522927,529.8062263187069,530.866917883961,532.6881830282937,533.7796307537687,535.6643140758732,537.0697590831223,538.4285261762479,540.2131663762282,540.6313902472951,541.8474371212013,544.3238901010053,545.6368332489349,547.0109120581222,547.9316133644893,549.4975675626614,550.9700100394839,552.0495722005649,553.7649721191589,555.7920205616825,556.8994764068553,557.5646591720586,559.3162370286822,560.2408074972957,562.5592076160458,564.1608791107861,564.5060559381499,566.698787682808,567.7317579011769,568.9239551796294,570.0511147824636,572.4199841324528,573.6146105267582,575.0938860144948,575.8072471409288,577.0390034720982,579.0988346720366,580.1369593623846,581.9465762659016,583.2360882191673,584.5617059034655,585.9845632049883,586.7427718912502,588.1396632662479,590.6603975167653,591.7258580650481,592.5713583002256,593.974714682231,595.728153697389,596.3627683283937,598.4930773461648,599.5456403643649,601.6021367359326,602.5791678863874,603.6256189035792,604.6162184937532,606.383460422109,608.4132173111873,609.3895751547201,610.8391629377394,611.7742096208872,613.5997786756371,614.6462378722326,615.538563369407,618.1128313664424,619.1844825979537,620.2728936722275,621.7092945279486,622.375002739779,624.2699000181779,626.0192834276544,627.268396850783,628.3258623594604,630.4738874382921,630.8057809271976,632.2251411671159,633.5468582522518,635.5238003106055,637.3971931598373,637.9255139808225,638.9279382668568,640.6947946688257,641.9454996657053,643.2788837813979,644.990578229748,646.3481915955016,647.7617530042888,648.7864008887824,650.1975193452564,650.668683891396,653.6495716053947,654.3019205863194,655.7094630223556,656.9640845994606,658.1756144186054,659.663845972964,660.7167325952793,662.2965864311004,664.244604652273,665.342763095599,666.5151477041729,667.1484948945555,668.9758488202351,670.3235852058626,672.4581835841698,673.0435782861476,674.3558978101232,676.1396743636268,677.230180668764,677.8004447462214,679.7421978825282,681.8949915331519,682.6027350197505,684.0135498138695,684.9726298620984,686.163223587728,687.9615431847036,689.3689413622724,690.4747350323504,692.4516844155208,693.1769700606018,694.5339086998731,695.7263359209268,696.6260699003457,699.1320954760135,700.2967391321434,701.3017429546461,702.2273431457605,704.0338392955254,705.1258139546193,706.184654799518,708.26907088511,709.2295885702842,711.1302741796854,711.9002899143753,712.7493834701013,714.0827718206694,716.1123964540521,717.4825697031002,718.7427865454858,719.6971009883657,721.3511622185364,722.2775049756742,723.8458210451284,724.5626138903791,727.0564032300493,728.4054815889341,728.7587497956142,730.4164821227564,731.4173549185986,732.8180527144998,734.789643252378,735.7654592085784,737.0529289122653,738.5804211713738,739.9095236740419,740.573807447295,741.7573355729417,743.8950131424737,745.3449895506119,746.4993058994323,747.6745636242696,748.2427544650845,750.6559503621243,750.9663810666508,752.8876215672024,754.3223704717127,755.8393089760378,756.768248439951,758.1017292464126,758.9002382248924,760.282366983512,762.700033249691,763.5930661728372,764.3075227241802,766.0875400998362,767.2184721555395,768.2814618065092,769.6934072526244,771.0708393136783,772.961617565757,774.1177446279405,775.0478470965805,775.9997119631714,777.2997485295925,779.157076949189,780.3489250041816,782.1376643908121,782.5979439460735,784.2888226124655,785.739089700715,786.4611474505062,787.46846381591,790.0590923641196,790.8316204679211,792.4277076086046,792.8886525626226,794.4837918698931,795.6065961561624,797.2634700380356,798.7075701662963,799.6543362108977,801.604246462982,802.5419848784181,803.2430962042702,804.7622391126617,805.8616356670948,808.1518149359938,809.1977833633007,810.0818048864071,811.1843588465063];
  const TAU = 2 * Math.PI;
  const A = 1 / Math.sqrt(Math.PI);
  const COLORS = { grid: "#a6cab326", axis: "#cee1d452", mint: "#9ce5c0", gold: "#f6ba72", muted: "#a6bbb4", white: "#f7f5e9" };
  const $ = id => document.getElementById(id);
  const canvas = $("projection-canvas");
  const ctx = canvas.getContext("2d");
  const tabs = Array.from(document.querySelectorAll(".projection-tabs button"));
  const number = new Intl.NumberFormat("en-US");
  const dec = (x, places = 4) => x.toFixed(places);
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { scene: "planar", selected: { planar: 25, circles: null, zeros: 0 }, yaw: -.45, tilt: .65 };
  const titles = { planar: "Two spirals, one difference", circles: "Top view of the pair family", zeros: "Zeta zeros on the line and in the winding" };
  const selections = [];
  let visible = [];
  let pending = 0;
  let playing = null;

  function ulam(n) {
    if (n === 1) return [0, 0];
    const ring = Math.floor((Math.floor(Math.sqrt(n - 1)) + 1) / 2);
    const side = 2 * ring;
    const offset = (side + 1) ** 2 - n;
    if (offset < side) return [ring - offset, -ring];
    if (offset < 2 * side) return [-ring, -ring + offset - side];
    if (offset < 3 * side) return [-ring + offset - 2 * side, ring];
    return [ring, ring - offset + 3 * side];
  }

  function displacement(t) {
    const n = Math.floor(t);
    const f = t - n;
    const [x, y] = ulam(n);
    const [u, v] = f ? ulam(n + 1) : [x, y];
    const root = Math.sqrt(t);
    const k = Math.floor(root);
    const phase = TAU * (t - k * k) / (root + k);
    return [A * Math.cos(phase) - (x + f * (u - x)) / root,
            A * Math.sin(phase) - (y + f * (v - y)) / root];
  }

  function rotate(x, y, angle) {
    const c = Math.cos(angle), s = Math.sin(angle);
    return [x * c - y * s, x * s + y * c];
  }

  function cocoon(t) {
    const [x, y] = displacement(t);
    const r = Math.hypot(x, y);
    const [a, b] = rotate(x, y, -t);
    return r ? [x * a / r, x * b / r, y] : [0, 0, 0];
  }

  function sieve(max) {
    const composite = new Uint8Array(max + 1);
    composite[0] = composite[1] = 1;
    for (let p = 2; p * p <= max; p++) {
      if (composite[p]) continue;
      for (let m = p * p; m <= max; m += p) composite[m] = 1;
    }
    return composite;
  }

  const planeSieve = sieve(24000);
  const planarPoints = Array.from({ length: 24000 }, (_, i) => displacement(i + 1));
  const markers = ZERO_ORDINATES.map(cocoon);
  const windingCurve = Array.from({ length: Math.floor((ZERO_ORDINATES.at(-1) - 1) / .16) + 1 },
    (_, i) => cocoon(1 + .16 * i));
  let pairs;
  function pairData() {
    if (pairs) return pairs;
    const composite = sieve(3161 * 3162 + 1);
    pairs = [];
    for (let k = 30; k <= 3161; k++) {
      const n = k * (k + 1);
      if (n % 6) continue;
      const a = cocoon(n - 1), b = cocoon(n + 1);
      const left = composite[n - 1], right = composite[n + 1];
      pairs.push({ k, n, a, b, type: left && right ? "composites" : !left && !right ? "twins" : "mixed" });
    }
    return pairs;
  }

  function line(a, b, c, d, ink = COLORS.grid, width = 1) {
    ctx.beginPath();
    ctx.strokeStyle = ink;
    ctx.lineWidth = width;
    ctx.moveTo(a, b);
    ctx.lineTo(c, d);
    ctx.stroke();
  }

  function ring(x, y, r, ink, fill, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = width; ctx.stroke(); }
  }

  function text(label, x, y, color = COLORS.muted, align = "left") {
    ctx.font = "12px SFMono-Regular, Consolas, monospace";
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(label, x, y);
  }

  function canvasSize() {
    const { width, height } = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(width * dpr), h = Math.round(height * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    const gradient = ctx.createRadialGradient(width * .50, height * .48, 0, width * .50, height * .48, width * .68);
    gradient.addColorStop(0, "#193432");
    gradient.addColorStop(1, "#101e21");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    return [width, height];
  }

  function grid(x, y, size, w, h) {
    for (const inc of [-2, -1, 0, 1, 2]) {
      line(x + inc * size / 2, 20, x + inc * size / 2, h - 24, inc ? COLORS.grid : COLORS.axis);
      line(21, y + inc * size / 2, w - 21, y + inc * size / 2, inc ? COLORS.grid : COLORS.axis);
    }
    ring(x, y, 2, null, COLORS.axis);
  }

  function planar(w, h) {
    const limit = +$("planar-limit").value;
    const filter = $("planar-filter").value;
    const fraction = +$("planar-rotation").value / 100;
    $("planar-value").value = Math.round(fraction * 100) + "%";
    const scale = Math.min(w * .36, h * .32);
    const x0 = w / 2, y0 = h * .48;
    grid(x0, y0, scale, w, h);
    text("Dᵧ", x0 + 8, 24);
    text("Dₓ", w - 25, y0 - 8, COLORS.muted, "right");
    for (let n = 1; n <= limit; n++) {
      const prime = !planeSieve[n];
      if (!prime && filter === "primes") continue;
      const [x, y] = rotate(...planarPoints[n - 1], -fraction * n);
      selections.push({ id: n, x: x0 + scale * x, y: y0 - scale * y, prime });
    }
    for (const prime of [false, true]) {
      ctx.fillStyle = prime ? "#c5e9a874" : "#7abcb02c";
      const r = filter === "primes" ? 1.65 : prime ? 1.3 : .9;
      ctx.beginPath();
      for (const p of selections) {
        if (p.prime !== prime) continue;
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, TAU);
      }
      ctx.fill();
    }
    const p = current();
    if (p) {
      line(x0, y0, p.x, p.y, "#f6ba728f", 1.3);
      ring(p.x, p.y, 5, "#152827", COLORS.gold, 1.5);
      const tx = p.x > w - 105 ? p.x - 12 : p.x + 12;
      text("n = " + number.format(p.id), tx, Math.max(19, p.y - 7), COLORS.gold, p.x > w - 105 ? "right" : "left");
      const [dx, dy] = planarPoints[p.id - 1];
      $("projection-detail").textContent = "n = " + number.format(p.id) + (p.prime ? " · prime" : p.id === 1 ? " · unit" : " · composite") +
        "\nD = (" + dec(dx) + ", " + dec(dy) + ")";
    }
    text(fraction ? "Rotation −" + dec(fraction, 2) + "n" : "Normalized difference D", 17, h - 13);
    $("plot-count").textContent = number.format(selections.length) + " points";
  }

  function chordFoot(a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy);
    return [a[0] + t * dx, a[1] + t * dy, t];
  }

  function circles(w, h) {
    const limit = +$("circle-limit").value;
    const mode = $("circle-filter").value;
    const guides = $("circle-guides").checked;
    const range = pairData().filter(r => r.k <= limit);
    const list = range.filter(r => mode === "all" || r.type === mode);
    const side = w / 2;
    const maps = [];
    line(side, 19, side, h - 18, "#dce9df27");
    for (const odd of [true, false]) {
      const subsets = range.filter(r => Boolean(r.k % 2) === odd);
      const shown = list.filter(r => Boolean(r.k % 2) === odd);
      const R = A + (odd ? .5 : -.5);
      const ink = odd ? COLORS.gold : COLORS.mint;
      const x0 = side * (odd ? .5 : 1.5), y0 = h * .51;
      const extent = Math.max(R * 1.13, ...subsets.flatMap(({a,b}) => [Math.hypot(a[0],a[1]),Math.hypot(b[0],b[1])])) * 1.06;
      const scale = Math.min(side * .43, h * .37) / extent;
      const map = (a,b) => [x0 + a * scale, y0 - b * scale];
      maps.push({ odd, R, x0, y0, map, ink, scale });
      line(x0 - side * .43, y0, x0 + side * .43, y0);
      line(x0, 44, x0, h - 40);
      ctx.setLineDash([4, 5]);
      ring(x0, y0, R * scale, "#cfddd39c");
      if (guides) ring(x0, y0, R * Math.cos(1) * scale, ink);
      ctx.setLineDash([]);
      ctx.strokeStyle = odd ? "#ffb36b30" : "#9ce5c032";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const r of shown) {
        const [x,y] = map(r.a[0],r.a[1]), [u,v] = map(r.b[0],r.b[1]);
        ctx.moveTo(x,y);
        ctx.lineTo(u,v);
        selections.push({ id: r.k, x: (x+u)/2, y: (y+v)/2, alternate: [[x,y],[u,v]], r });
      }
      ctx.stroke();
      text(odd ? "Odd k" : "Even k", odd ? 14 : side + 14, 25, ink);
      text("R ≈ " + dec(R, 3), x0, h - 20, ink, "center");
    }
    selections.sort((a,b) => a.id - b.id);
    if (state.selected.circles === null && selections.length) state.selected.circles = selections.at(Math.floor(selections.length * .65)).id;
    const p = current();
    if (p) {
      const { r } = p;
      const { x0, y0, map, ink } = maps[r.k % 2 ? 0 : 1];
      const a = map(...r.a), b = map(...r.b);
      const [fx, fy, t] = chordFoot(r.a,r.b);
      const f = map(fx,fy);
      line(...a,...b,ink,2.4);
      ring(...a,4,"#152827",ink);
      ring(...b,4,"#152827",ink);
      if (guides) {
        if (t < 0 || t > 1) {
          ctx.setLineDash([3,3]);
          line(...(t < 0 ? a : b),...f,ink);
          ctx.setLineDash([]);
        }
        line(x0,y0,...f,COLORS.white);
        const radial = Math.hypot(f[0]-x0,f[1]-y0);
        const tangent = Math.hypot(b[0]-a[0],b[1]-a[1]);
        if (radial > 12 && tangent > 8) {
          const ax = 7*(x0-f[0])/radial, ay = 7*(y0-f[1])/radial;
          const bx = 7*(b[0]-a[0])/tangent, by = 7*(b[1]-a[1])/tangent;
          line(f[0]+ax,f[1]+ay,f[0]+ax+bx,f[1]+ay+by,COLORS.white);
          line(f[0]+ax+bx,f[1]+ay+by,f[0]+bx,f[1]+by,COLORS.white);
        }
        ring(...f,3,null,COLORS.white);
      }
      const type = { twins:"twin primes", composites:"both composite", mixed:"one prime" }[r.type];
      $("projection-detail").textContent = "k = " + number.format(r.k) + " · " + type + "\n" +
        number.format(r.n-1) + " ↔ " + number.format(r.n+1) + "\nh = " + dec(Math.hypot(fx,fy), 5);
    }
    $("plot-count").textContent = number.format(selections.length) + " pairs";
  }

  function zeros(w,h) {
    const n = +$("zero-count").value;
    const view = $("zero-view").value;
    $("zero-value").value = String(n);
    const lineShown = view !== "winding", winding = view !== "critical";
    const split = lineShown && winding ? Math.max(88, w * .27) : lineShown ? w : 0;
    const tau = ZERO_ORDINATES[n-1];
    const highest = Math.ceil(tau / 50) * 50;
    const playHeight = h - 69;
    for (let i = 0; i < n; i++) selections.push({ id:i, alternate:[] });
    if (lineShown) {
      const cx = split / 2 + (winding ? 5 : 0);
      const top = 36, bottom = h - 33;
      if (winding) line(split, 15, split, h - 20);
      line(cx,top,cx,bottom,COLORS.axis);
      text("τ",cx+8,top);
      text("σ = ½",cx,bottom+18,COLORS.muted,"center");
      for (let i = 0; i <= 4; i++) {
        const t = i * highest / 4;
        const y = bottom - t / highest * playHeight;
        line(cx-13,y,cx+13,y,COLORS.axis);
        text(number.format(t),cx-20,y+4,COLORS.muted,"right");
      }
      for (let i = 0; i < n; i++) {
        const y = bottom - ZERO_ORDINATES[i] / highest * playHeight;
        ring(cx,y,n > 150 ? 1.5 : 2,null,"#dbe7be9a");
        selections[i].alternate.push([cx,y]);
      }
    }
    if (winding) {
      const w2 = w - split, cx = split + w2 * .5, cy = h * .52;
      const scale = Math.min(w2, h) * .38;
      const cyaw=Math.cos(state.yaw), syaw=Math.sin(state.yaw), ct=Math.cos(state.tilt), st=Math.sin(state.tilt);
      const point = ([x,y,z]) => [cx + scale * (x * cyaw - y * syaw),
        cy - scale * (z * ct + (x * syaw + y * cyaw) * st)];
      for (const linePair of [[[0,0,-1.1],[0,0,1.1]],[[-1.2,0,0],[1.2,0,0]],[[0,-1.2,0],[0,1.2,0]]]) {
        line(...point(linePair[0]),...point(linePair[1]));
      }
      ctx.strokeStyle = n < 180 ? "#a5ceb365" : "#a5ceb346";
      ctx.lineWidth = .9;
      ctx.beginPath();
      for (let i = 0; i < Math.min(windingCurve.length, Math.floor((tau-1)/.16)+1); i++) {
        const [x,y] = point(windingCurve[i]);
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.lineTo(...point(markers[n-1]));
      ctx.stroke();
      for (let i = 0; i < n; i++) {
        const [x,y] = point(markers[i]);
        ring(x,y,n > 150 ? 2 : 2.7,"#142b25a0","#c1e49b",.7);
        selections[i].alternate.push([x,y]);
      }
      text("Cocoon curve B(γ)",split+14,h-16);
    }
    const p = current();
    if (p) {
      for (const [x,y] of p.alternate) ring(x,y,5.2,"#152827",COLORS.gold,1.4);
      $("projection-detail").textContent = "Zero " + number.format(p.id+1) +
        "\nσ = ½ · γ = " + dec(ZERO_ORDINATES[p.id], 8);
    }
    $("plot-count").textContent = number.format(n) + " of " + ZERO_ORDINATES.length + " zeros";
  }

  function current() {
    const selected = selections.find(p => p.id === state.selected[state.scene]);
    if (selected) return selected;
    const point = selections.at(-1);
    if (point) state.selected[state.scene] = point.id;
    return point;
  }

  function draw() {
    pending = 0;
    selections.length = 0;
    const [w,h] = canvasSize();
    if (w <= 1 || h <= 1) return;
    if (state.scene === "planar") planar(w,h);
    else if (state.scene === "circles") circles(w,h);
    else zeros(w,h);
    visible = selections.slice();
    const pos = visible.findIndex(p => p.id === state.selected[state.scene]);
    $("projection-back").disabled = pos <= 0;
    $("projection-forward").disabled = pos < 0 || pos === visible.length - 1;
    if (pos < 0) $("projection-detail").textContent = "No points in this selection.";
  }

  function update() {
    if (!pending) pending = requestAnimationFrame(draw);
  }

  function switchScene(id) {
    if (!Object.hasOwn(titles,id)) return;
    stopPlay();
    state.scene = id;
    for (const tab of tabs) {
      const on = tab.dataset.scene === id;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    }
    $("projection-panel").setAttribute("aria-labelledby","tab-" + id);
    $("plot-title").textContent = titles[id];
    for (const el of document.querySelectorAll("[data-tools],[data-notes]")) {
      el.hidden = (el.dataset.tools || el.dataset.notes) !== id;
    }
    updateHelp();
    update();
  }

  function updateHelp() {
    const turn = state.scene === "zeros" && $("zero-view").value !== "critical";
    canvas.dataset.interaction = turn ? "rotate" : "point";
    canvas.setAttribute("aria-label",titles[state.scene]);
    $("projection-help").textContent = turn ?
      "Drag the winding to turn it. Choose a dot or use the arrow buttons to inspect a zero." :
      "Choose a point in the chart or use the arrow buttons to inspect it.";
  }

  function step(direction) {
    const pos = visible.findIndex(p => p.id === state.selected[state.scene]);
    const next = visible[pos + direction];
    if (next) {
      state.selected[state.scene] = next.id;
      update();
    }
  }

  function stopPlay() {
    if (!playing) return;
    cancelAnimationFrame(playing.raf);
    playing.button.textContent = playing.label;
    playing = null;
  }

  function play(which) {
    const isZero = which === "zero";
    const input = $(isZero ? "zero-count" : "planar-rotation");
    const button = $(which + "-play");
    const label = isZero ? "Play winding" : "Play rotation";
    if (playing) { stopPlay(); return; }
    if (reduceMotion.matches) {
      input.value = input.value === input.max ? input.min : input.max;
      if (isZero) state.selected.zeros = +input.value - 1;
      update();
      return;
    }
    button.textContent = "Pause";
    playing = { button,label,raf:0 };
    const start = performance.now(), duration = isZero ? 7800 : 4600;
    const frame = now => {
      if (!playing) return;
      const portion = Math.min(1,(now-start)/duration);
      input.value = Math.round(+input.min + portion * (+input.max - +input.min));
      if (isZero) state.selected.zeros = +input.value - 1;
      update();
      if (portion < 1) playing.raf = requestAnimationFrame(frame);
      else stopPlay();
    };
    playing.raf = requestAnimationFrame(frame);
  }

  for (const tab of tabs) {
    tab.addEventListener("click", () => { location.hash = tab.dataset.scene; switchScene(tab.dataset.scene); });
    tab.addEventListener("keydown", event => {
      const at = tabs.indexOf(tab);
      const key = event.key;
      const next = key === "ArrowRight" ? (at+1)%tabs.length : key === "ArrowLeft" ?
        (at+tabs.length-1)%tabs.length : key === "Home" ? 0 : key === "End" ? tabs.length-1 : -1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      tabs[next].click();
    });
  }
  window.addEventListener("hashchange", () => switchScene(location.hash.slice(1) || "planar"));
  for (const id of ["planar-filter","planar-limit","planar-rotation","circle-filter","circle-limit","circle-guides","zero-view","zero-count"]) {
    $(id).addEventListener("input", () => {
      stopPlay();
      if (id === "zero-count") state.selected.zeros = +$(id).value - 1;
      if (id === "zero-view") updateHelp();
      update();
    });
  }
  $("planar-play").addEventListener("click",() => play("planar"));
  $("zero-play").addEventListener("click",() => play("zero"));
  $("projection-back").addEventListener("click",() => step(-1));
  $("projection-forward").addEventListener("click",() => step(1));
  canvas.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      step(event.key === "ArrowLeft" ? -1 : 1);
    }
  });

  let drag = null;
  canvas.addEventListener("pointerdown", event => {
    drag = { x: event.clientX, y: event.clientY, dx: event.clientX, dy: event.clientY, moved: false };
    if (canvas.dataset.interaction === "rotate") canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", event => {
    if (!drag || canvas.dataset.interaction !== "rotate") return;
    drag.moved ||= Math.hypot(event.clientX-drag.x,event.clientY-drag.y) > 5;
    if (!drag.moved) return;
    state.yaw += (event.clientX-drag.dx)*.013;
    state.tilt = Math.min(1.48,Math.max(-1.48,state.tilt+(event.clientY-drag.dy)*.012));
    drag.dx = event.clientX;
    drag.dy = event.clientY;
    update();
  });
  canvas.addEventListener("pointercancel", () => { drag = null; });
  canvas.addEventListener("pointerup", event => {
    if (!drag || drag.moved) { drag = null; return; }
    drag = null;
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    let nearest, best = 30;
    for (const point of visible) {
      const candidates = [...(point.alternate || [])];
      if (point.x !== undefined) candidates.push([point.x,point.y]);
      for (const [px,py] of candidates) {
        const distance = Math.hypot(px-x,py-y);
        if (distance < best) { best = distance; nearest = point; }
      }
    }
    if (nearest) { state.selected[state.scene] = nearest.id; update(); }
  });
  new ResizeObserver(update).observe(canvas);
  const initial = location.hash.slice(1);
  switchScene(Object.hasOwn(titles,initial) ? initial : "planar");
})();
