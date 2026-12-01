// An in-page replacement for window.confirm: a modal <dialog> styled like the rest of the site.
// Resolves true only when the user presses the confirm button; Cancel, Escape and a click on the
// backdrop all resolve false.

export interface ConfirmOptions {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
}

export function confirmDialog(doc: Document, message: string, options: ConfirmOptions = {}): Promise<boolean> {
  return new Promise((resolve) => {
    const dialog = doc.createElement("dialog");
    dialog.className = "confirm-dialog";
    dialog.setAttribute("aria-labelledby", "confirm-title");
    dialog.setAttribute("aria-describedby", "confirm-message");

    const heading = doc.createElement("h2");
    heading.id = "confirm-title";
    heading.textContent = options.title ?? "Are you sure?";

    const text = doc.createElement("p");
    text.id = "confirm-message";
    text.textContent = message;

    const cancel = doc.createElement("button");
    cancel.type = "button";
    cancel.dataset.action = "confirm-cancel";
    cancel.textContent = options.cancelLabel ?? "Cancel";

    const accept = doc.createElement("button");
    accept.type = "button";
    accept.dataset.action = "confirm-accept";
    accept.className = "danger";
    accept.textContent = options.confirmLabel ?? "Delete";

    const actions = doc.createElement("div");
    actions.className = "confirm-actions";
    actions.append(cancel, accept);
    dialog.append(heading, text, actions);

    let answer = false;
    const finish = () => {
      dialog.remove();
      resolve(answer);
    };
    accept.addEventListener("click", () => {
      answer = true;
      dialog.close();
    });
    cancel.addEventListener("click", () => dialog.close());
    dialog.addEventListener("close", finish); // Escape and dialog.close() both land here
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close(); // click on the backdrop
    });

    doc.body.append(dialog);
    dialog.showModal();
    cancel.focus(); // the safe choice is the default
  });
}
