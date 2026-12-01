// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { confirmDialog } from "./confirm-dialog";

beforeAll(() => {
  // jsdom has no <dialog> behaviour yet; model open/close and the "close" event.
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => (document.body.innerHTML = ""));

const button = (action: string) => document.querySelector<HTMLButtonElement>(`[data-action="${action}"]`)!;

describe("confirmDialog", () => {
  it("shows the message and resolves true on confirm, removing itself", async () => {
    const answer = confirmDialog(document, "Delete this row?");
    expect(document.querySelector(".confirm-dialog")?.textContent).toContain("Delete this row?");
    button("confirm-accept").click();
    await expect(answer).resolves.toBe(true);
    expect(document.querySelector(".confirm-dialog")).toBeNull();
  });

  it("resolves false on cancel and on Escape-style close", async () => {
    const a = confirmDialog(document, "x");
    button("confirm-cancel").click();
    await expect(a).resolves.toBe(false);

    const b = confirmDialog(document, "x");
    document.querySelector<HTMLDialogElement>(".confirm-dialog")!.close();
    await expect(b).resolves.toBe(false);
  });

  it("renders the message as text, not HTML", () => {
    void confirmDialog(document, '<img src=x onerror="alert(1)">');
    expect(document.querySelector(".confirm-dialog img")).toBeNull();
  });
});
