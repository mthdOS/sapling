const KEY = "package-manager";
const CHOICE = `[name="${KEY}"]`;

/** Shows one package manager in every code block, and remembers it for the next visit. */
export function shareChoice(): void {
  const show = (manager: string | null): void => {
    for (const choice of document.querySelectorAll<HTMLInputElement>(CHOICE)) {
      if (choice.value === manager) choice.checked = true;
    }
  };

  document.addEventListener("change", ({ target }) => {
    if (!(target instanceof HTMLInputElement) || !target.matches(CHOICE)) return;
    show(target.value);
    localStorage.setItem(KEY, target.value);
  });
  document.addEventListener("astro:after-swap", () => show(localStorage.getItem(KEY)));
}
