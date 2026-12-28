import html from "./_current.html?raw";
import auth from "./_auth.css?raw";
import login from "./_login.css?raw";
import suite from "./_suite.css?raw";
import controls from "./_form-controls.css?raw";
import "./_group.css";

export function Current() {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll('script,link[rel="stylesheet"]').forEach(node => node.remove());
  for (const css of [auth, login, suite, controls]) {
    const style = doc.createElement("style");
    style.textContent = css;
    doc.head.append(style);
  }
  const overlay = doc.querySelector<HTMLElement>("[data-country-overlay]");
  if (overlay) { overlay.hidden = false; overlay.dataset.stage = "spinner"; }
  const source = "<!doctype html>" + doc.documentElement.outerHTML.replaceAll(
    "/pages/assets/", "/__mockup/images/auth-reference/",
  );
  return <iframe className="auth-reference-frame" title="Choix du pays — composant actuel extrait" srcDoc={source} sandbox="" />;
}
