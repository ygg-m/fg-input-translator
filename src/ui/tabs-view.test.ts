// @vitest-environment happy-dom
import { describe, expect, it, vi } from "vitest";
import { renderTabs } from "./tabs-view";
import type { TabsHandlers, TabsModel } from "./tabs-view";

const model = (overrides: Partial<TabsModel> = {}): TabsModel => ({
  tabs: [
    { id: "tab-1", name: "Ryu" },
    { id: "tab-2", name: "Ken" },
    { id: "tab-3", name: "Chun-Li" },
  ],
  activeTab: "tab-2",
  rows: [
    { notation: "236P", label: "Fireball" },
    { notation: "5K" },
    { notation: "623P", label: "DP" },
  ],
  ...overrides,
});

const flush = () => new Promise((resolve) => setTimeout(resolve));

const handlers = (confirm = true): TabsHandlers => ({
  onSelectTab: vi.fn(),
  onAddTab: vi.fn(),
  onRenameTab: vi.fn(),
  onDeleteTab: vi.fn(),
  onMoveTab: vi.fn(),
  onNotationInput: vi.fn(),
  onLabelInput: vi.fn(),
  onAddRow: vi.fn(),
  onDuplicateRow: vi.fn(),
  onDeleteRow: vi.fn(),
  onMoveRow: vi.fn(),
  onClearTab: vi.fn(),
  onShareRow: vi.fn(),
  onShareTab: vi.fn(),
  onCopyImage: vi.fn(),
  onDownloadImage: vi.fn(),
  confirm: vi.fn(async () => confirm),
});

const action = (root: ParentNode, name: string, index = 0) =>
  root.querySelectorAll<HTMLButtonElement>(`[data-action="${name}"]`)[index]!;

describe("renderTabs", () => {
  it("lists the tabs with the active one selected, and reports selecting and adding", () => {
    const h = handlers();
    const { element } = renderTabs(document, model(), h);

    const tabs = [...element.querySelectorAll<HTMLElement>('[role="tab"]')];
    expect(tabs.map((t) => t.textContent)).toEqual(["Ryu", "Ken", "Chun-Li"]);
    expect(tabs.map((t) => t.getAttribute("aria-selected"))).toEqual(["false", "true", "false"]);
    expect(element.querySelector('[role="tablist"]')).not.toBeNull();

    tabs[2]!.click();
    expect(h.onSelectTab).toHaveBeenCalledWith("tab-3");

    action(element, "add-tab").click();
    expect(h.onAddTab).toHaveBeenCalledTimes(1);
  });

  it("makes the tablist keyboard-reachable with one tab stop and arrow-key movement", () => {
    const { element } = renderTabs(document, model(), handlers());
    document.body.append(element);
    const tabs = [...element.querySelectorAll<HTMLElement>('[role="tab"]')];
    expect(tabs.map((t) => t.tabIndex)).toEqual([-1, 0, -1]);
    // "+ New tab" is not a tab, so it does not live inside the tablist.
    expect(element.querySelector('[role="tablist"] [data-action="add-tab"]')).toBeNull();

    const press = (from: HTMLElement, key: string) => {
      from.focus();
      from.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    };
    press(tabs[1]!, "ArrowRight");
    expect(document.activeElement).toBe(tabs[2]);
    press(tabs[2]!, "ArrowRight");
    expect(document.activeElement).toBe(tabs[0]); // wraps
    press(tabs[0]!, "ArrowLeft");
    expect(document.activeElement).toBe(tabs[2]);
    press(tabs[2]!, "Home");
    expect(document.activeElement).toBe(tabs[0]);
    press(tabs[0]!, "End");
    expect(document.activeElement).toBe(tabs[2]);
    element.remove();
  });

  it("links the selected tab to a tab panel that holds its actions and rows", () => {
    const { element } = renderTabs(document, model(), handlers());
    const panel = element.querySelector('[role="tabpanel"]')!;
    const selected = element.querySelector('[role="tab"][aria-selected="true"]')!;
    expect(selected.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(selected.id);
    expect(panel.querySelector(".rows")).not.toBeNull();
    expect(panel.querySelector(".tab-actions")).not.toBeNull();
    expect(element.querySelector('[role="tablist"]')!.contains(panel)).toBe(false);
  });

  it("names each row's fields and buttons by row number so they can be told apart", () => {
    const { element } = renderTabs(document, model(), handlers());
    const labels = (selector: string) => [...element.querySelectorAll(selector)].map((e) => e.getAttribute("aria-label"));
    expect(labels('[name="notation"]')).toEqual(["Notation for row 1", "Notation for row 2", "Notation for row 3"]);
    expect(labels('[name="label"]')[1]).toBe("Label for row 2");
    expect(labels('[data-action="delete-row"]')).toEqual(["Delete (row 1)", "Delete (row 2)", "Delete (row 3)"]);
  });

  it("shows each row's notation and label with an output area, and reports typing without rebuilding", () => {
    const h = handlers();
    const view = renderTabs(document, model(), h);

    const rows = [...view.element.querySelectorAll<HTMLElement>(".row")];
    const notation = (i: number) => rows[i]!.querySelector<HTMLTextAreaElement>('[name="notation"]')!;
    const label = (i: number) => rows[i]!.querySelector<HTMLInputElement>('[name="label"]')!;

    expect(rows.map((_, i) => notation(i).value)).toEqual(["236P", "5K", "623P"]);
    expect(rows.map((_, i) => label(i).value)).toEqual(["Fireball", "", "DP"]);
    expect(view.outputs).toHaveLength(3);
    view.outputs.forEach((output, i) => expect(rows[i]!.contains(output)).toBe(true));

    const before = notation(1);
    before.value = "5K 2K";
    before.dispatchEvent(new Event("input", { bubbles: true }));
    label(0).value = "Fireball!";
    label(0).dispatchEvent(new Event("input", { bubbles: true }));

    expect(h.onNotationInput).toHaveBeenCalledWith(1, "5K 2K");
    expect(h.onLabelInput).toHaveBeenCalledWith(0, "Fireball!");
    expect(view.element.querySelectorAll<HTMLTextAreaElement>('[name="notation"]')[1]).toBe(before);
  });

  describe("tab actions", () => {
    it("moves the active tab, disabled at the ends", () => {
      const h = handlers();
      const { element } = renderTabs(document, model(), h);

      action(element, "move-tab-left").click();
      action(element, "move-tab-right").click();
      expect(h.onMoveTab).toHaveBeenNthCalledWith(1, "tab-2", -1);
      expect(h.onMoveTab).toHaveBeenNthCalledWith(2, "tab-2", 1);

      const first = renderTabs(document, model({ activeTab: "tab-1" }), h).element;
      expect(action(first, "move-tab-left").disabled).toBe(true);
      expect(action(first, "move-tab-right").disabled).toBe(false);
      const last = renderTabs(document, model({ activeTab: "tab-3" }), h).element;
      expect(action(last, "move-tab-right").disabled).toBe(true);
    });

    it("asks before deleting the active tab and only deletes when confirmed", async () => {
      const no = handlers(false);
      action(renderTabs(document, model(), no).element, "delete-tab").click();
      await flush();
      expect(no.confirm).toHaveBeenCalledWith(expect.stringContaining("Ken"));
      expect(no.confirm).toHaveBeenCalledWith(expect.stringContaining("3 rows"));
      expect(no.onDeleteTab).not.toHaveBeenCalled();

      const yes = handlers(true);
      action(renderTabs(document, model(), yes).element, "delete-tab").click();
      await flush();
      expect(yes.onDeleteTab).toHaveBeenCalledWith("tab-2");
    });
  });

  describe("renaming", () => {
    const start = (view: ReturnType<typeof renderTabs>) => {
      action(view.element, "rename-tab").click();
      return view.element.querySelector<HTMLInputElement>('[name="tabName"]')!;
    };
    const press = (input: HTMLInputElement, key: string) =>
      input.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));

    it("swaps the active tab for a text box that Enter commits", () => {
      const h = handlers();
      const view = renderTabs(document, model(), h);
      const input = start(view);

      expect(input.value).toBe("Ken");
      expect(view.element.querySelector('[role="tab"][data-tab-id="tab-2"]')).toBeNull();

      input.value = "Ken BnBs";
      press(input, "Enter");
      expect(h.onRenameTab).toHaveBeenCalledWith("tab-2", "Ken BnBs");
    });

    it("restores the tab on Escape without renaming, and commits on blur only when changed", () => {
      const h = handlers();
      const view = renderTabs(document, model(), h);

      const escaped = start(view);
      escaped.value = "never";
      press(escaped, "Escape");
      expect(h.onRenameTab).not.toHaveBeenCalled();
      expect(view.element.querySelector('[role="tab"][data-tab-id="tab-2"]')!.textContent).toBe("Ken");

      const untouched = start(view);
      untouched.dispatchEvent(new Event("blur"));
      expect(h.onRenameTab).not.toHaveBeenCalled();

      const edited = start(view);
      edited.value = "Ken 2";
      edited.dispatchEvent(new Event("blur"));
      expect(h.onRenameTab).toHaveBeenCalledWith("tab-2", "Ken 2");
    });

    it("can be started from outside for a newly created tab", () => {
      const view = renderTabs(document, model(), handlers());
      document.body.append(view.element);

      view.startRename("tab-3");

      const input = view.element.querySelector<HTMLInputElement>('[name="tabName"]')!;
      expect(input.value).toBe("Chun-Li");
      expect(document.activeElement === input || input.matches(":focus")).toBe(true);
    });
  });

  describe("row controls", () => {
    it("moves, duplicates and adds rows, with the end buttons disabled", () => {
      const h = handlers();
      const { element } = renderTabs(document, model(), h);

      expect([action(element, "move-row-up", 0).disabled, action(element, "move-row-up", 1).disabled]).toEqual([true, false]);
      expect([action(element, "move-row-down", 2).disabled, action(element, "move-row-down", 1).disabled]).toEqual([true, false]);

      action(element, "move-row-up", 1).click();
      action(element, "move-row-down", 1).click();
      action(element, "duplicate-row", 2).click();
      action(element, "add-row").click();

      expect(h.onMoveRow).toHaveBeenNthCalledWith(1, 1, -1);
      expect(h.onMoveRow).toHaveBeenNthCalledWith(2, 1, 1);
      expect(h.onDuplicateRow).toHaveBeenCalledWith(2);
      expect(h.onAddRow).toHaveBeenCalledTimes(1);
    });

    it("asks before deleting a row or clearing the tab", async () => {
      const no = handlers(false);
      const refused = renderTabs(document, model(), no).element;
      action(refused, "delete-row", 1).click();
      action(refused, "clear-tab").click();
      await flush();
      expect(no.confirm).toHaveBeenCalledTimes(2);
      expect(no.confirm).toHaveBeenLastCalledWith(expect.stringContaining("Ken"));
      expect(no.onDeleteRow).not.toHaveBeenCalled();
      expect(no.onClearTab).not.toHaveBeenCalled();

      const yes = handlers(true);
      const accepted = renderTabs(document, model(), yes).element;
      action(accepted, "delete-row", 1).click();
      action(accepted, "clear-tab").click();
      await flush();
      expect(yes.onDeleteRow).toHaveBeenCalledWith(1);
      expect(yes.onClearTab).toHaveBeenCalledTimes(1);
    });
  });

  it("keeps hostile names and notations inert and can focus a row's notation box", () => {
    const hostile = '<img src=x onerror="alert(1)">';
    const view = renderTabs(
      document,
      model({ tabs: [{ id: "tab-1", name: hostile }], activeTab: "tab-1", rows: [{ notation: hostile, label: hostile }] }),
      handlers(),
    );
    document.body.append(view.element);

    expect(view.element.querySelector("img")).toBeNull();
    expect(view.element.querySelector('[role="tab"]')!.textContent).toBe(hostile);
    expect(view.element.querySelector<HTMLTextAreaElement>('[name="notation"]')!.value).toBe(hostile);

    view.focusRow(0);
    expect(document.activeElement).toBe(view.element.querySelector('[name="notation"]'));
  });

  it("offers sharing a single row and the whole tab", () => {
    const h = handlers();
    const { element } = renderTabs(document, model(), h);

    action(element, "share-row", 2).click();
    action(element, "share-tab").click();

    expect(h.onShareRow).toHaveBeenCalledWith(2);
    expect(h.onShareTab).toHaveBeenCalledTimes(1);
  });

  it("offers copying and downloading a row as an image", () => {
    const h = handlers();
    const { element } = renderTabs(document, model(), h);

    action(element, "copy-image", 1).click();
    action(element, "download-image", 2).click();

    expect(h.onCopyImage).toHaveBeenCalledWith(1);
    expect(h.onDownloadImage).toHaveBeenCalledWith(2);
  });
});
