// The three topic links and the full guide share one document.
(() => {
  const header = document.querySelector(".lab-header");
  const links = [...header.querySelectorAll('a[href^="guide.html"]')];
  function highlight() {
    const current = links.find(link => link.hash === location.hash) || header.querySelector(".guide-link");
    for (const link of links) {
      if (link === current) link.setAttribute("aria-current", link.hash ? "location" : "page");
      else link.removeAttribute("aria-current");
    }
  }
  window.addEventListener("hashchange", highlight);
  highlight();
})();
