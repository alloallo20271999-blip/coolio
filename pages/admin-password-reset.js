/* Separate extension: the imported administration scripts remain unchanged. */
(() => {
  "use strict";
  let dialog, target, opener, busy = false, controller;
  function mountDialog() {
    dialog = document.createElement("dialog");
    dialog.id = "admin-password-reset";
    dialog.setAttribute("aria-labelledby", "admin-password-title");
    dialog.innerHTML = `<form>
      <h2 id="admin-password-title">Réinitialiser le mot de passe</h2>
      <p data-password-target></p>
      <p>Les sessions ouvertes de ce compte seront déconnectées. Son solde, ses produits et ses opérations ne seront pas modifiés.</p>
      <label>Nouveau mot de passe<input name="new_password" type="password" minlength="8" maxlength="256" autocomplete="new-password" required></label>
      <label>Confirmer le nouveau mot de passe<input name="confirmation" type="password" minlength="8" maxlength="256" autocomplete="new-password" required></label>
      <label>Votre mot de passe administrateur<input name="admin_password" type="password" autocomplete="current-password" required></label>
      <label class="admin-password-confirm"><input name="confirmed" type="checkbox" required>Je confirme la réinitialisation de ce compte et la déconnexion de ses sessions.</label>
      <p data-password-status role="status" aria-live="polite"></p>
      <div class="admin-password-actions"><button type="button" data-password-cancel>Annuler</button><button type="submit">Réinitialiser</button></div>
    </form>`;
    document.body.append(dialog);
    const form = dialog.querySelector("form");
    const status = dialog.querySelector("[data-password-status]");
    dialog.querySelector("[data-password-cancel]").onclick = () => dialog.close();
    dialog.addEventListener("close", () => {
      controller?.abort();
      form.reset();
      status.textContent = "";
      opener?.focus();
    });
    dialog.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (busy || !form.reportValidity()) return;
      const data = new FormData(form);
      if (data.get("new_password") !== data.get("confirmation")) {
        status.textContent = "Les deux mots de passe doivent être identiques.";
        return;
      }
      busy = true;
      controller = new AbortController();
      const request = controller;
      const uid = target;
      status.textContent = "Réinitialisation en cours…";
      form.querySelectorAll("button").forEach(button => { button.disabled = true; });
      try {
        const response = await fetch(`/api/admin/users/${uid}/reset-password`, {
          method: "POST", credentials: "same-origin", signal: request.signal,
          headers: {"Content-Type": "application/json"},
          body: JSON.stringify({new_password: data.get("new_password"),
            confirmation: data.get("confirmation"), confirmed: data.get("confirmed") === "on",
            admin_password: data.get("admin_password")}),
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Réinitialisation refusée.");
        form.reset();
        status.textContent = "Mot de passe réinitialisé. Les anciennes sessions ont été déconnectées.";
      } catch (error) {
        if (error.name !== "AbortError") status.textContent = error.message || "Connexion impossible. Vérifiez le résultat avant de réessayer.";
      } finally {
        form.querySelector('[name="admin_password"]').value = "";
        data.delete("new_password"); data.delete("confirmation"); data.delete("admin_password");
        busy = false;
        form.querySelectorAll("button").forEach(button => { button.disabled = false; });
      }
    });
  }
  function attach() {
    const panel = document.querySelector(".admin-user-panel");
    if (!panel || panel.querySelector("[data-user-password-reset]")) return;
    const uid = panel.querySelector("header small")?.textContent.match(/Utilisateur #(\d+)/)?.[1];
    const body = panel.querySelector(".admin-user-body");
    if (!uid || !body) return;
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.userPasswordReset = uid;
    button.textContent = "Réinitialiser le mot de passe";
    button.onclick = () => {
      if (busy) return;
      if (!dialog) mountDialog();
      target = uid;
      opener = button;
      dialog.querySelector("form").reset();
      dialog.querySelector("[data-password-status]").textContent = "";
      dialog.querySelector("[data-password-target]").textContent = `Compte utilisateur #${uid}`;
      dialog.showModal();
      dialog.querySelector('[name="new_password"]').focus();
    };
    body.prepend(button);
  }
  new MutationObserver(attach).observe(document.body, {childList: true, subtree: true});
  document.addEventListener("click", event => {
    if (event.target.closest?.("#logout")) dialog?.close();
  });
  attach();
})();
