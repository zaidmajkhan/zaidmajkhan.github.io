function revealShift(el) {
  const value = getComputedStyle(el).translate;
  if (!value || value === "none") return 0;
  const parts = value.trim().split(/\s+/);
  const y = parts.length > 1 ? parts[1] : "0px";
  const shift = parseFloat(y);
  return Number.isFinite(shift) ? shift : 0;
}

export function anchorTop(target, options = {}) {
  if (!target || target.id === "hero" || target.id === "main-content") return 0;
  const header = document.querySelector("header");
  const pill = header?.querySelector(".wrap") || header;
  const gap = window.matchMedia("(max-width: 700px)").matches ? 36 : 40;
  const offset = (pill?.getBoundingClientRect().bottom || 76) + gap;
  let anchor = target.querySelector(".eyebrow, h1, h2") || target;
  if (options.revealForm && target.id === "contact") {
    anchor = target.querySelector("form")?.closest(".card") || anchor;
  } else {
    anchor = anchor.closest(".card") || anchor;
  }
  const top = anchor.getBoundingClientRect().top + window.scrollY - revealShift(anchor);
  return Math.max(0, top - offset);
}
