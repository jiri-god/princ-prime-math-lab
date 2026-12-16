"use strict";

// Shared map for the sculpture gallery. The camera belongs to each exhibit.
window.ppFree = new URLSearchParams(location.search).get("lens") !== "original";
document.documentElement.dataset.lens = window.ppFree ? "free" : "original";

// B(t), extended linearly at the origin and oddly to negative inputs.
function ppB(t){
  if(t===0)return [0,0,0];
  const u=Math.max(1,Math.abs(t)),k=Math.floor(u),h=u-k,r=Math.sqrt(u);
  function xy(n){
    if(n===1)return [0,0];
    const m=Math.floor((Math.floor(Math.sqrt(n-1))+1)/2),s=2*m,j=(s+1)**2-n;
    return j<s?[m-j,-m]:j<2*s?[-m,-m+j-s]:j<3*s?[-m+j-2*s,m]:[m,m-j+3*s];
  }
  const a=xy(k),b=xy(k+1);
  const x=Math.cos(2*Math.PI*r)/Math.sqrt(Math.PI)-(a[0]+(b[0]-a[0])*h)/r;
  const y=Math.sin(2*Math.PI*r)/Math.sqrt(Math.PI)-(a[1]+(b[1]-a[1])*h)/r;
  const d=Math.min(1,Math.max(-1,t)),w=Math.hypot(x,y);
  if(!w)return [0,0,0];
  return [d*x*(x*Math.cos(u)+y*Math.sin(u))/w,d*x*(y*Math.cos(u)-x*Math.sin(u))/w,d*y];
}
// x is sigma minus one half. h is the extra relief of a 3D source.
function ppXYZ(x,t,h=0,B=ppB(t)){
  const a=B[0]+.165*t+h,b=B[1],c=B[2]+x,r=Math.sqrt(a*a+b*b+c*c);
  const alpha=.46*t-.57*r,beta=.14*t+.56*r;
  const ca=Math.cos(alpha),sa=Math.sin(alpha),cb=Math.cos(beta),sb=Math.sin(beta);
  const z=b*sa+c*ca;
  return [a*cb+z*sb,b*ca-c*sa,z*cb-a*sb];
}

(() => {
  const bar = document.querySelector(".art-nav");
  const list = bar?.querySelector(".art-list");
  if (!list) return;
  const rail = list.parentElement;
  const links = Array.from(list.querySelectorAll("a"));
  const active = list.querySelector("[aria-current]");
  const exhibits = new Set(links.slice(0, -1).map(link => link.pathname));
  const measured = bar.classList.contains("measured");
  function el(tag, name, text) {
    const node = document.createElement(tag);
    node.className = name;
    if (text) node.textContent = text;
    return node;
  }
  function button(name, text, label, action) {
    const b = el("button", name, text);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", action);
    return b;
  }

  // The URL is the only source of lens selection. Leave unrelated views
  // (notably Cocoon and Space, which share the Shell page) alone.
  const initial = () => new URLSearchParams(location.search).get("lens") !== "original";
  function retarget(parent) {
    for (const a of parent.querySelectorAll("a[href]")) {
      const path = a.getAttribute("href");
      if (path.startsWith("#") || !exhibits.has(a.pathname) || !path.includes(".html")) continue;
      if (a.pathname.endsWith("/index.html") && a.hash !== "#shell") continue;
      const url = new URL(a.href);
      if (url.protocol !== location.protocol || url.host !== location.host) continue;
      if (window.ppFree) url.searchParams.delete("lens");
      else url.searchParams.set("lens", "original");
      const next = url.pathname.split("/").pop() + url.search + url.hash;
      if (next !== path) a.setAttribute("href", next);
    }
  }
  function choose(free) {
    if (window.ppFree === free) return;
    const url = new URL(location.href);
    if (free) url.searchParams.delete("lens");
    else url.searchParams.set("lens", "original");
    try { history.replaceState(history.state, "", url); }
    catch { /* Local file previews can have restricted history access. */ }
    sync(free);
  }
  function lensPicker() {
    const group = el("span", "art-switch");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Sculpture lens");
    for (const name of ["Free", "Original"]) {
      const option = button("art-lens", name, name, () => choose(name === "Free"));
      option.dataset.lens = name.toLowerCase();
      group.append(option);
    }
    return group;
  }
  function sync(free) {
    const changed = window.ppFree !== free;
    window.ppFree = free;
    document.documentElement.dataset.lens = free ? "free" : "original";
    for (const b of document.querySelectorAll(".art-lens")) {
      b.setAttribute("aria-pressed", String((b.dataset.lens === "free") === free));
    }
    retarget(document);
    if (changed) {
      if (picker?.open) photos();
      window.dispatchEvent(new CustomEvent("pplens", {detail:{free}}));
    }
  }

  // Only the overflow row scrolls. A second page can continue at the same
  // horizontal position without moving the visitor to another tab.
  function step(sign) {
    list.scrollBy({left:sign*Math.max(120, list.clientWidth*.75), behavior:"instant"});
  }
  const prev = button("art-arrow", "‹", "Earlier exhibits", () => step(-1));
  const next = button("art-arrow", "›", "Later exhibits", () => step(1));
  rail.prepend(prev);
  rail.append(next);
  function edges() {
    prev.disabled = list.scrollLeft <= 1;
    next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
  }
  function reveal(link) {
    if (!link || bar.hidden) return;
    const box = link.getBoundingClientRect(), strip = list.getBoundingClientRect();
    if (box.left < strip.left) list.scrollLeft += box.left - strip.left;
    if (box.right > strip.right) list.scrollLeft += box.right - strip.right;
    edges();
  }
  function fit() {
    if (bar.hidden) return;
    rail.classList.toggle("art-scroll", list.scrollWidth > rail.clientWidth + 1);
    reveal(active);
    edges();
  }
  list.addEventListener("scroll", edges, {passive:true});
  list.addEventListener("keydown", event => {
    if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
    const i = links.indexOf(event.target);
    if (i < 0) return;
    const index = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:links.length-1}[event.key];
    if (index === undefined) return;
    event.preventDefault();
    const target = links[(index+links.length)%links.length];
    target.focus({preventScroll:true});
    reveal(target);
  });
  const positionKey = "art-menu:offset";
  list.addEventListener("click", () => {
    try { sessionStorage.setItem(positionKey, String(list.scrollLeft)); } catch {}
  });
  function restore() {
    fit();
    try { list.scrollLeft = Number(sessionStorage.getItem(positionKey)) || 0; } catch {}
    reveal(active);
  }

  const catalogue = [
    ["Mandelbulb", "mandelbulb", "mandelbulb.html"],
    ["Mandelbrot", "mandelbrot", "mandelbrot.html"],
    ["Seahorse", "seahorse", "mandelbrot.html#seahorse"],
    ["Newton", "newton", "newton.html#roots"],
    ["Prime Bloom", "prime-bloom", "prime-bloom.html"],
    ["Zeta Shell", "zeta-shell", "index.html#shell"],
    ["Zeta Split", "zeta-split", "zeta-split.html"],
    ["Dirichlet paths", "dirichlet", "dirichlet.html"],
    ["Triangle", "triangle", "shapes-studio.html#triangle"],
    ["Disk", "disk", "shapes-studio.html#disk"],
    ["Square", "square", "shapes-studio.html#square"],
    ["Cube", "cube", "solids.html#cube"],
    ["Sphere", "sphere", "solids.html#sphere"]
  ];
  const firstJulia = catalogue.length;
  const julia = {
    basilica:"Basilica", rabbit:"Douady rabbit", spiral:"Seahorse spiral",
    circle:"Circle", dendrite:"Dendrite", dust:"Fractal dust", halcyon:"Halcyon",
    cauliflower:"Cauliflower", "silver-loom":"Silver Loom", "glass-fan":"Glass Fan",
    cascade:"Cascade", afterimage:"Afterimage"
  };
  for (const [slug, name] of Object.entries(julia)) {
    catalogue.push([name, "j-" + slug, "sculpture-gallery.html#" + slug]);
  }
  let picker, observer;
  function photos() {
    // Listen only while the dialog is open. The browser's default lazy
    // loading distance can exceed the height of the entire collection.
    observer?.disconnect();
    const images = picker.querySelectorAll("img");
    const mode = document.documentElement.dataset.lens;
    const source = img => "sculptures/" + img.dataset.art + "-" + mode + ".jpg";
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(entries => {
        for (const {target, isIntersecting} of entries) {
          if (!isIntersecting || !picker.open || mode !== document.documentElement.dataset.lens) continue;
          target.src = source(target);
          observer.unobserve(target);
        }
      }, {root:picker, rootMargin:"80px 0px"});
    }
    for (const img of images) {
      if (img.getAttribute("src") === source(img)) continue;
      img.removeAttribute("src");
      if (observer) observer.observe(img);
      else img.src = source(img);
    }
  }
  function makePicker() {
    const box = el("dialog", "art-dialog");
    box.setAttribute("aria-labelledby","art-title");
    const top = el("div", "art-top");
    const title = el("h2", "", "Sculptures");
    title.id = "art-title";
    top.append(title, lensPicker(), button("art-close", "×", "Close gallery", () => box.close()));
    box.append(top);
    for (const [label, items] of [["Around the lab",catalogue.slice(0,firstJulia)],["Julia sets",catalogue.slice(firstJulia)]]) {
      const grid = el("div", "art-grid");
      for (const [name, id, path] of items) {
        const a = el("a", "art-photo");
        a.href = path;
        const img = document.createElement("img");
        img.alt = "";
        img.dataset.art = id;
        img.loading = "lazy";
        img.decoding = "async";
        a.append(img, el("span", "", name));
        grid.append(a);
      }
      box.append(el("h3", "", label), grid);
    }
    box.addEventListener("click", e => {
      if (e.target.closest("a")) box.close();
      else if (e.target === box) {
        const r = box.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close();
      }
    });
    box.addEventListener("close", () => {
      observer?.disconnect();
      browse.focus({preventScroll:true});
    });
    document.body.append(box);
    return box;
  }
  function open() {
    if (!picker) picker = makePicker();
    sync(window.ppFree);
    picker.showModal();
    photos();
  }
  const browse = button("art-browse", "", `Browse all ${catalogue.length} sculptures`, open);
  browse.append(el("span", "", "Browse all"));
  browse.setAttribute("aria-haspopup", "dialog");
  bar.prepend(browse);
  if (!measured) bar.append(lensPicker());
  sync(window.ppFree);
  new ResizeObserver(fit).observe(rail);
  window.addEventListener("pageshow", () => { sync(initial()); restore(); });
  window.addEventListener("popstate", () => {
    sync(initial());
    requestAnimationFrame(restore);
  });
  window.addEventListener("hashchange", () => requestAnimationFrame(restore));
  const facts = document.querySelector(".gallery-fact");
  if (facts) new MutationObserver(() => retarget(facts)).observe(facts,{childList:true,subtree:true});
  restore();
})();
