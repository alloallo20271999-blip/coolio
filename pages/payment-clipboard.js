/* Copying displayed payment details never initiates or declares a payment. */
(() => {
  async function copy(value, source) {
    const text = String(value ?? "").trim();
    if (!text) return "unavailable";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return "copied";
      }
    } catch {
      // Safari/in-app browsers may deny the asynchronous clipboard API.
    }
    const previousFocus = document.activeElement;
    const selection = window.getSelection();
    const previousRanges = selection
      ? Array.from({length: selection.rangeCount}, (_, i) => selection.getRangeAt(i).cloneRange())
      : [];
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.tabIndex = -1;
    field.setAttribute("aria-hidden", "true");
    field.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;padding:0;border:0;opacity:0;font-size:16px";
    document.body.append(field);
    let copied = false;
    try {
      field.focus({preventScroll:true});
      field.select();
      field.setSelectionRange(0, text.length);
      copied = document.execCommand("copy") === true;
    } catch {
      // If all programmatic copying is blocked, select the visible source below.
    } finally {
      field.remove();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus({preventScroll:true});
      if (selection) {
        selection.removeAllRanges();
        previousRanges.forEach(range => selection.addRange(range));
      }
    }
    if (copied) return "copied";
    if (source instanceof HTMLElement && source.isConnected && selection) {
      source.style.userSelect = "text";
      source.style.webkitUserSelect = "text";
      const range = document.createRange();
      range.selectNodeContents(source);
      selection.removeAllRanges();
      selection.addRange(range);
      return "selected";
    }
    return "unavailable";
  }
  window.paymentClipboard = {copy};
})();
