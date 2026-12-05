import { useEffect } from "react";

export const useIgnorePasswordManagers = (id: string) => {
  useEffect(() => {
    const element = document.getElementById(id);
    const input = element instanceof HTMLInputElement ? element : element?.querySelector<HTMLInputElement>("input");
    if (!input) {
      return;
    }

    const apply = () => {
      if (input.type !== "search") {
        input.type = "search";
      }
      input.readOnly = true;
      input.setAttribute("autocomplete", "off");
      input.setAttribute("data-bwignore", "true");
      input.setAttribute("data-1p-ignore", "true");
    };

    apply();

    const observer = new MutationObserver(apply);
    observer.observe(input, { attributes: true, attributeFilter: ["type"] });
    return () => observer.disconnect();
  }, [id]);
};
