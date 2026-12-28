(() => {
  const form = document.querySelector("[data-password-change-form]");
  if (!form) return;
  const status = document.querySelector("[data-password-status]");
  form.addEventListener("submit", event => {
    event.preventDefault();
    form.reset();
    status.replaceChildren(document.createTextNode("Aucun changement n’a été envoyé. "));
    const link = document.createElement("a");
    link.href = "/service-client";
    link.textContent = "Contacter le service client";
    status.append(link);
  });
})();
