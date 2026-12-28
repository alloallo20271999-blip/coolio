(() => {
  let dialog;
  let loading = false;
  async function showNotification() {
    if (loading || dialog?.open) return;
    if (dialog) {
      dialog.showModal();
      dialog.focus({ preventScroll: true });
      dialog.querySelector(".btl-avis-body").scrollTop = 0;
      return;
    }
    loading = true;
    try {
      const response = await fetch("/notifications");
      if (!response.ok || response.redirected) throw new Error();
      const documentCopy = new DOMParser().parseFromString(await response.text(), "text/html");
      const card = documentCopy.querySelector("[data-notification-card]");
      if (!card) throw new Error();
      dialog = document.createElement("dialog");
      dialog.className = "btl-notice-dialog";
      dialog.tabIndex = -1;
      dialog.setAttribute("aria-labelledby", "notification-title");
      const closeButtons = card.querySelectorAll("[data-notification-close]");
      closeButtons.forEach((button) => {
        button.setAttribute("aria-label", "Fermer la notification pour cette visite");
        button.addEventListener("click", () => dialog.close());
      });
      dialog.append(card);
      document.body.append(dialog);
      dialog.showModal();
      dialog.focus({ preventScroll: true });
      card.querySelector(".btl-avis-body").scrollTop = 0;
    } catch {
      const message = document.createElement("p");
      message.setAttribute("role", "status");
      message.textContent = "Notification indisponible. Consultez la rubrique Notifications de votre compte.";
      document.querySelector("main")?.prepend(message);
    } finally {
      loading = false;
    }
  }
  document.querySelectorAll("[data-notification-open]").forEach((btn) => {
    btn.addEventListener("click", showNotification);
  });
  window.addEventListener("pageshow", showNotification);
})();
