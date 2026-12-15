"use strict";

{
  const copy = document.getElementById("puss-copy-prompt");

  if (copy && typeof pussPromptText === "string") {
    const fallback = document.getElementById("puss-copy-fallback");
    const text = document.getElementById("puss-copy-text");
    const status = document.getElementById("puss-copy-status");

    copy.hidden = false;
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(pussPromptText);
        fallback.hidden = true;
        status.textContent = "Prompt copied.";
      } catch {
        text.value = pussPromptText;
        fallback.hidden = false;
        text.focus();
        text.select();
        status.textContent = "Copy the selected text with your keyboard or device controls.";
      }
    });
  }

  if (location.protocol === "file:" && typeof pussPromptText === "string" && typeof pussMarkdownText === "string") {
    // Browsers can ignore the download attribute for file-to-file links.
    for (const [filename, body] of [["puss-prompt.txt", pussPromptText], ["puss.md", pussMarkdownText]]) {
      for (const link of document.querySelectorAll(`a[href="${filename}"][download]`)) {
        link.href = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
        link.download = filename;
      }
    }
  }
}

// The initial center line lies in a fixed two-plane. The horizontal
// segment in the unfolded strip realizes its intrinsic distance.
{
  const slider = document.getElementById("travel-t");
  if (slider) {
    const byId = id => document.getElementById("travel-" + id);
    const a = 1 / Math.sqrt(Math.PI);
    const q = t => 2 * Math.atan(t) / Math.PI;
    const speed = u => Math.hypot(a, 2 / (Math.PI * (1 + u*u)));
    const x = t => 22 + 300 * a * t;
    const y = t => 174 - 300 * q(t);
    function path(t) {
      return Array.from({length:101}, (_, i) => {
        const u = i * t / 100;
        return (i ? "L" : "M") + x(u) + " " + y(u);
      }).join("");
    }
    function updateTravel() {
      const t = slider.valueAsNumber;
      const h = t / 128;
      let sum = speed(0) + speed(t);
      for (let i=1; i<128; ++i) sum += (i % 2 ? 4 : 2) * speed(i*h);
      byId("value").textContent = t.toFixed(2);
      byId("chord").textContent = "≈ " + Math.hypot(a*t, q(t)).toFixed(6);
      byId("in").textContent = "≈ " + (sum*h/3).toFixed(6);
      byId("path").setAttribute("d", path(t));
      byId("line").setAttribute("d", "M22 174L" + x(t) + " " + y(t));
      byId("point").setAttribute("cx", x(t));
      byId("point").setAttribute("cy", y(t));
    }
    byId("all").setAttribute("d", path(1));
    slider.addEventListener("input", updateTravel);
    updateTravel();
    slider.closest(".travel").hidden = false;
  }
}
