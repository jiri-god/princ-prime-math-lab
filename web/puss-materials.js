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
