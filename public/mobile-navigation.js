const trigger = document.querySelector("#mobile-navigation-trigger");
const dialog = document.querySelector("#mobile-navigation");

if (
  trigger instanceof HTMLButtonElement &&
  dialog instanceof HTMLDialogElement
) {
  // Invoker commands work without scripts in current browsers. Older browsers
  // with native dialog support use the same modal behaviour through the DOM API.
  if (!("commandForElement" in HTMLButtonElement.prototype)) {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      dialog.showModal();
    });
    dialog
      .querySelector('button[command="close"]')
      ?.addEventListener("click", (event) => {
        event.preventDefault();
        dialog.close();
      });
  }

  const desktop = matchMedia("(min-width: 40rem)");
  desktop.addEventListener("change", ({ matches }) => {
    if (matches && dialog.open) dialog.close();
  });

  // Some browsers do not focus an invoker after a pointer activation.
  dialog.addEventListener("close", () => {
    if (desktop.matches) {
      const nav = trigger.parentElement?.querySelector("nav");
      const link =
        nav?.querySelector('[aria-current="page"]') ?? nav?.querySelector("a");
      link?.focus({ preventScroll: true });
    } else {
      trigger.focus({ preventScroll: true });
    }
  });
}
