import html from "./_implemented.html?raw";
import auth from "./_auth.css?raw";
import login from "./_login.css?raw";
import suite from "./_suite.css?raw";
import controls from "./_form-controls.css?raw";
import panels from "./_panels.css?raw";
import picker from "./_picker.js?raw";
import countries from "./_countries.json";
import "./_group.css";

type Stage = "spinner" | "dots" | "ready";

// Actual application markup/styles/controller, with only the transport frozen
// so each requested design state can be examined indefinitely on the canvas.
export function ReferencePreview({ stage }: { stage: Stage }) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  doc.querySelectorAll('script,link[rel="stylesheet"]').forEach(node => node.remove());
  for (const css of [auth, login, suite, controls, panels]) {
    const style = doc.createElement("style");
    style.textContent = css;
    doc.head.append(style);
  }
  const script = doc.createElement("script");
  script.textContent = `
    const previewStage = ${JSON.stringify(stage)};
    const countries = ${JSON.stringify(countries)};
    window.fetch = async function(url) {
      if (String(url).endsWith('/api/country-picker/config')) {
        if (previewStage === 'spinner') return new Promise(() => {});
        return {ok:true, json:async () => ({countries_url:'/api/countries'})};
      }
      if (String(url).endsWith('/api/countries')) {
        if (previewStage === 'dots') return new Promise(() => {});
        return {ok:true, json:async () => structuredClone(countries)};
      }
      throw new Error('Request disabled in isolated design preview');
    };
    ${picker.replace("minimumDisplay(600, controller.signal)", "minimumDisplay(0, controller.signal)")
      .replace("minimumDisplay(800, controller.signal)", "minimumDisplay(0, controller.signal)")}
    window.setupCountryPicker();
    const overlay = document.querySelector('[data-country-overlay]');
    new MutationObserver(() => {
      if (['dots', 'ready'].includes(overlay.dataset.stage)) {
        document.querySelector('.country-sheet').focus();
      }
    }).observe(overlay, {attributes:true, attributeFilter:['data-stage']});
    document.querySelector('.country-trigger').click();
    document.addEventListener('submit', event => event.preventDefault());
    document.addEventListener('click', event => {
      if (event.target.closest('a')) event.preventDefault();
    });
  `;
  doc.body.append(script);
  const source = "<!doctype html>" + doc.documentElement.outerHTML.replaceAll(
    "/pages/assets/", "/__mockup/images/auth-reference/",
  );
  return <iframe className="auth-reference-frame" title={`Panneau de connexion — ${stage}`} srcDoc={source} sandbox="allow-scripts" />;
}
