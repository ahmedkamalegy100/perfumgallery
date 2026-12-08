// Turns "$179" / "$$179.00" into "EGP 179" everywhere on the page.
const SKIP = ["SCRIPT", "STYLE", "TEXTAREA", "INPUT"];

function fixNode(node) {
  const v = node.nodeValue;
  if (!v || !v.includes("$")) return;

  let out = v.replace(/\$+\s?(?=\d)/g, "EGP ");

  // React often renders "$" and the number as two separate pieces of text
  if (out.trim() === "$") {
    const next = node.nextSibling && node.nextSibling.nodeValue;
    out = next && /^\s*(\$|EGP)/.test(next) ? "" : "EGP ";
  }
  if (out !== v) node.nodeValue = out;
}

function walk(node) {
  if (node.nodeType === 3) fixNode(node);
  else if (node.nodeType === 1 && !SKIP.includes(node.tagName)) {
    node.childNodes.forEach(walk);
  }
}

export function startEgpSwap() {
  walk(document.body);
  new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      m.addedNodes.forEach(walk);
      if (m.type === "characterData") walk(m.target);
    });
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}