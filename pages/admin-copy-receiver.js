/* Independent extension: formats "Numéro de réception" without country calling code
 * and adds the native copy button while leaving the imported admin.js untouched. */
(() => {
  const PREFIX_RE = /^(?:\+|00)(221|225|226|227|228|229|237)(?=\d{8,10}$)/;
  const COPY_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';

  const stripCountryCode = (value) => {
    const raw = String(value ?? "").trim();
    if (!raw || raw === "—" || raw.toLowerCase() === "non renseigné") return raw;
    const compact = raw.replace(/[\s.-]+/g, "");
    const stripped = compact.replace(PREFIX_RE, "");
    return stripped || raw;
  };

  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));

  const enhanceCell = (small) => {
    if (!small || small.dataset.localReceiver === "1") return;
    const label = small.querySelector("b");
    if (!label) return;
    const normalized = (label.textContent || "").trim().toLowerCase();
    if (normalized !== "numéro de réception" && normalized !== "numero de reception") return;

    const valueEl = label.nextElementSibling;
    if (!valueEl) return;

    const raw = (valueEl.textContent || "").trim();
    const local = stripCountryCode(raw);
    small.dataset.localReceiver = "1";

    if (!local || local === "—" || local.toLowerCase() === "non renseigné") return;

    const wrapper = document.createElement("span");
    wrapper.className = "admin-copyable-value";
    wrapper.innerHTML =
      `<span>${escapeHtml(local)}</span>` +
      `<button type="button" data-copy-value="${escapeHtml(local)}" ` +
      `title="Copier le numéro de réception" aria-label="Copier le numéro de réception">` +
      `${COPY_ICON}</button>`;
    valueEl.replaceWith(wrapper);
  };

  const scan = (root) => {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches(".admin-detail-grid small")) {
      enhanceCell(root);
      return;
    }
    if (root.querySelectorAll) {
      root.querySelectorAll(".admin-detail-grid small").forEach(enhanceCell);
    }
  };

  const start = () => {
    const target = document.querySelector("#dashboard-view") || document.body;
    if (!target) return;
    scan(target);
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType === 1) scan(node);
        }
      }
    });
    observer.observe(target, { childList: true, subtree: true });
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
