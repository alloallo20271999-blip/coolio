import source from "./_source.html?raw";
import payment from "./_payment.css?raw";
import flow from "./_flow.css?raw";
import "./_group.css";

export function Current() {
  const doc = new DOMParser().parseFromString(source, "text/html");
  doc.querySelectorAll("script,link").forEach(node => node.remove());
  const style = doc.createElement("style");
  style.textContent = payment + "\n" + flow;
  doc.head.append(style);
  const text = (selector: string, value: string) => {
    const el = doc.querySelector(selector);
    if (el) el.textContent = value;
  };
  text("[data-deposit-amount]", "FCFA 2 500");
  text("[data-deposit-prefix]", "+228");
  text("[data-deposit-flag]", "TG");
  const operators = doc.querySelector(".deposit-operator-options");
  for (const name of ["T-Money", "Moov Money"]) {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "deposit-operator";
    button.textContent = name;
    operators?.append(button);
  }
  const bodyStyle = doc.createElement("style");
  bodyStyle.textContent = "a{pointer-events:none} form button{pointer-events:none}";
  doc.head.append(bodyStyle);
  return <iframe className="togo-extracted-frame" title="Parcours actuel extrait — Togo" sandbox=""
    srcDoc={("<!doctype html>" + doc.documentElement.outerHTML).replaceAll("/pages/assets/", "/__mockup/images/togo-payment/")} />;
}
