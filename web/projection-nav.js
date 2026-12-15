"use strict";

(() => {
  // One entry per view. A new page only needs the stylesheet, this script and
  // a .projection-nav container. Hash links keep existing viewer state alive.
  const views = [
    ["Zero resonance", "resonance.html"],
    ["Unfolding PUSS", "unfold.html"],
    ["Planar U–S", "projections.html#planar"],
    ["Circles & tangents", "projections.html#circles"],
    ["Zero winding", "projections.html#zeros"],
    ["Prime waves", "wave.html#primes"],
    ["Twin centers", "wave.html#twins"]
  ];
  const page = location.pathname.split("/").pop();
  const bar = document.querySelector(".projection-nav");
  const list = document.createElement("div");
  list.className = "projection-strip";
  function arrow(label, direction) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", label);
    button.title = label;
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox","0 0 24 24");
    icon.setAttribute("aria-hidden","true");
    const path = document.createElementNS(icon.namespaceURI,"path");
    path.setAttribute("d",direction > 0 ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7");
    icon.append(path);
    button.append(icon);
    button.addEventListener("click", () => {
      const distance = Math.max(130, list.clientWidth * .72);
      list.scrollBy({left: direction * distance,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    });
    return button;
  }
  const left = arrow("Scroll to earlier projections", -1);
  const right = arrow("Scroll to later projections", 1);
  const links = views.map(([title, url]) => {
    const link = document.createElement("a");
    link.textContent = title;
    link.href = url;
    list.append(link);
    return link;
  });
  bar.replaceChildren(left, list, right);
  const initialTitle = document.title;
  let current;
  function edges() {
    left.disabled = list.scrollLeft <= 1;
    right.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
  }
  function reveal(link) {
    const x = link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
    list.scrollLeft = Math.max(0, x);
    edges();
  }
  function resize() {
    const room = bar.clientWidth;
    const need = list.scrollWidth > room + 1;
    bar.classList.toggle("overflow",need);
    if (current) reveal(current);
  }
  list.addEventListener("scroll",edges,{passive:true});
  list.addEventListener("keydown",event=>{
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const i = links.indexOf(event.target);
    if (i < 0) return;
    const next = {Home:0,End:links.length-1,ArrowRight:i+1,ArrowLeft:i-1}[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const target = links[(next+links.length)%links.length];
    target.focus({preventScroll:true});
    reveal(target);
  });
  function activate(){
    if (page === "projections.html" && !location.hash) {
      location.replace(views[0][1]);
      return;
    }
    const route = page + location.hash;
    let active = views.findIndex(([,url])=>url===route);
    if (active < 0) active = views.findIndex(([,url])=>url.split("#")[0]===page);
    current = links[active];
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
    if (page === "projections.html") {
      const topic = route.endsWith("#zeros") ? "guide.html#zeta" : "index.html#space";
      for (const link of document.querySelectorAll(".lab-header nav a")) {
        if (link.getAttribute("href") === topic) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      const root = document.querySelector(".projections-main");
      document.getElementById("projection-heading").textContent = current.textContent;
      if (root.hidden) {
        root.hidden = false;
        document.getElementById("projections-fallback").remove();
        const script = document.createElement("script");
        script.src = "projections.js";
        document.head.append(script);
      }
    }
    if (page === "wave.html") document.querySelector(".wave-intro h1").textContent = current.textContent;
    document.title = page === "projections.html" || (page === "wave.html" && route.endsWith("#twins"))
      ? current.textContent + " · " + initialTitle : initialTitle;
    resize();
  }
  window.addEventListener("hashchange",activate);
  window.addEventListener("pageshow",()=>requestAnimationFrame(resize));
  new ResizeObserver(resize).observe(bar);
  activate();
})();
