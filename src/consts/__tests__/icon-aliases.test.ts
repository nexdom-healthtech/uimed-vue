// Draws each component in the states that render an icon alias of the underlying components (e.g.
// the arrows of the pagination), and checks that every icon on the page is drawn. An alias missing
// from `icons` draws nothing: its path is the name of an icon font class instead

import Alert from "@/components/alert/alert.vue";
import AppBar from "@/components/app-bar/app-bar.vue";
import Chips from "@/components/chips/chips.vue";
import DataSet from "@/components/data-sets/data-set/data-set.vue";
import Details from "@/components/details/details.vue";
import DetailsItem from "@/components/details/details-item.vue";
import Toast from "@/components/dialogs/toast.vue";
import AutocompleteField from "@/components/inputs/autocomplete-field/autocomplete-field.vue";
import Checkbox from "@/components/inputs/checkbox/checkbox.vue";
import DateTimeField from "@/components/inputs/date-time-field/date-time-field.vue";
import FileField from "@/components/inputs/file-field/file-field.vue";
import MaskField from "@/components/inputs/mask-field/mask-field.vue";
import Radio from "@/components/inputs/radio/radio.vue";
import TextField from "@/components/inputs/text-field/text-field.vue";
import NavigationMenu from "@/components/navigation-menu/navigation-menu.vue";
import Steps from "@/components/steps/steps.vue";
import AdvancedTable from "@/components/tables/advanced-table/advanced-table.vue";
import Tabs from "@/components/tabs/tabs.vue";
import useToast from "@/composables/dialogs/use-toast.ts";
import { icons } from "@/consts/icons.ts";
import type { Icon } from "@/consts/types.ts";
import { vueTestUtilsPluginUimed } from "@/unit-test.ts";
import * as mdiIcons from "@mdi/js";
import { mount, type VueWrapper } from "@vue/test-utils";
import { h, type Component } from "vue";
import { VLayout } from "vuetify/components";

const mdiPaths = new Set(Object.values(mdiIcons));
const wrappers: VueWrapper[] = [];

afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe("icon aliases", () => {
  it("should draw the navigation button of the app bar", async () => {
    mountAttached(AppBar, { navigation: true });

    await expectDrawnAliases(["menu"]);
  });

  it("should draw the expandable options of the app bar's user menu", async () => {
    const wrapper = mountAttached(AppBar, {
      dataTestid: "app-bar",
      user: { title: "Maria", options: [{ description: "Perfil", items: [] }] },
    });
    await wrapper.find("[data-testid='app-bar-user']").trigger("click");

    await expectDrawnAliases(["expand"]);
  });

  it("should draw the remove buttons of the closable chips", async () => {
    mountAttached(Chips, { items: [{ text: "Ativos" }], closable: true });

    await expectDrawnAliases(["close"]);
  });

  it("should draw the close button and the icon of each color of the toasts", async () => {
    mountAttached(Toast);
    const { toast } = useToast();
    for (const color of ["positive", "informative", "caution", "danger"] as const) {
      toast({ message: color, color });
    }

    await expectDrawnAliases(["close", "success", "info", "warning", "error"]);
  });

  it.each([
    ["positive", "success"],
    ["informative", "info"],
    ["caution", "warning"],
    ["danger", "error"],
  ] as const)("should draw the icon of the %s alert", async (color, alias) => {
    mountAttached(Alert, { message: color, color });

    await expectDrawnAliases([alias]);
  });

  it("should draw the clear button of the text field", async () => {
    mountAttached(TextField, { type: "search", modelValue: "Maria" });

    await expectDrawnAliases(["clear"]);
  });

  it("should draw the clear button and the upload icon of the file field", async () => {
    mountAttached(FileField, { modelValue: new File(["a"], "laudo.pdf") });

    await expectDrawnAliases(["clear", "upload"]);
    expect(document.querySelectorAll(".v-icon")).toHaveLength(2);
  });

  it("should draw the clear button of the mask field", async () => {
    mountAttached(MaskField, { mask: "###", clearable: true, modelValue: "123" });

    await expectDrawnAliases(["clear"]);
  });

  it("should draw the clear button and the date picker of the date and time field", async () => {
    const wrapper = mountAttached(DateTimeField, {
      type: "datetime",
      clearable: true,
      modelValue: "2026-10-16T10:30",
    });
    await wrapper.find(".v-field__append-inner .v-icon").trigger("click");

    await expectDrawnAliases(["clear", "prev", "next", "subgroup"]);
  });

  it.each([
    ["the autocomplete field", true],
    ["the combobox", false],
  ])("should draw the menu, clear button and options of %s", async (_, strict) => {
    const wrapper = mountAttached(AutocompleteField, {
      items: ["Brasil", "Portugal"],
      modelValue: ["Brasil"],
      strict,
      multiple: true,
      clearable: true,
    });
    await vi.runAllTimersAsync();
    await wrapper.find(".v-field").trigger("mousedown");

    await expectDrawnAliases(["dropdown", "clear", "checkboxOn", "checkboxOff"]);
  });

  it.each<[string, boolean, Icon]>([
    ["checked", true, "checkboxOn"],
    ["unchecked", false, "checkboxOff"],
  ])("should draw the %s checkbox", async (_, modelValue, alias) => {
    mountAttached(Checkbox, { modelValue });

    await expectDrawnAliases([alias]);
  });

  it("should draw the selected and unselected options of the radio", async () => {
    mountAttached(Radio, {
      label: "Tipo de pessoa",
      items: [
        { label: "Física", value: "F" },
        { label: "Jurídica", value: "J" },
      ],
      modelValue: "F",
    });

    await expectDrawnAliases(["radioOn", "radioOff"]);
  });

  it("should draw the groups of the navigation menu, collapsed and expanded", async () => {
    const wrapper = mountAttached(NavigationMenu, {
      modelValue: true,
      items: [{ description: "Cadastros", icon: "folder", items: [{ description: "Pacientes" }] }],
    });

    await expectDrawnAliases(["expand"]);

    await wrapper.find(".v-list-group button.v-list-item").trigger("click");

    await expectDrawnAliases(["collapse"]);
  });

  it("should draw the search item and the icons of the navigation menu's collapsed rail", async () => {
    window.innerWidth = 1280;
    window.dispatchEvent(new Event("resize"));

    try {
      mountAttached(NavigationMenu, {
        items: [
          { description: "Cadastros", icon: "folder", items: [{ description: "Pacientes" }] },
        ],
      });

      await expectDrawnAliases(["search", "folder", "expand"]);
    } finally {
      window.innerWidth = 1024;
      window.dispatchEvent(new Event("resize"));
    }
  });

  it("should draw the details, collapsed and expanded", async () => {
    const wrapper = mountAttached({
      render: () => h(Details, null, { default: () => h(DetailsItem, { title: "Detalhes" }) }),
    });

    await expectDrawnAliases(["expand"]);

    await wrapper.find(".v-expansion-panel-title").trigger("click");

    await expectDrawnAliases(["collapse"]);
  });

  it("should draw the scroll arrows of the tabs, when they overflow on a large screen", async () => {
    window.innerWidth = 1280;
    window.dispatchEvent(new Event("resize"));

    try {
      const wrapper = mountAttached(Tabs, { items: [{ title: "Dados" }, { title: "Endereço" }] });
      // jsdom has no layout, so the tabs never overflow: scrolling them shows the arrows too
      const container = wrapper.find(".v-slide-group__container");
      Object.defineProperty(container.element, "scrollLeft", { value: 10 });
      await container.trigger("scroll");

      await expectDrawnAliases(["prev", "next"]);
    } finally {
      window.innerWidth = 1024;
      window.dispatchEvent(new Event("resize"));
    }
  });

  it("should draw the check of the complete steps, also on the current, navigable step", async () => {
    mountAttached(Steps, {
      items: [
        { title: "Dados", complete: true },
        { title: "Endereço", icon: "home", complete: true },
        { title: "Contato" },
      ],
      modelValue: 1,
      navigable: true,
    });

    await expectDrawnAliases(["complete"]);
  });

  it("should draw the pagination of the data set", async () => {
    mountAttached(DataSet, { items: [{ id: 1 }, { id: 2 }], itemsPerPage: 1 });

    await expectDrawnAliases(["prev", "next"]);
  });

  it("should draw the sorting, the checkboxes and the pagination of the advanced table", async () => {
    const items = [
      { id: 1, name: "Ana" },
      { id: 2, name: "Bruno" },
    ];
    mountAttached(AdvancedTable, {
      headers: [
        { key: "id", title: "Código" },
        { key: "name", title: "Nome" },
      ],
      items,
      itemsPerPage: 2,
      sortBy: [{ key: "id", order: "desc" }],
      selectable: true,
      selected: [items[0]],
    });

    await expectDrawnAliases([
      "sortAsc",
      "sortDesc",
      "checkboxIndeterminate",
      "checkboxOn",
      "checkboxOff",
    ]);
  });

  it("should draw the pagination of the advanced table", async () => {
    mountAttached(AdvancedTable, {
      headers: [{ key: "id", title: "Código" }],
      items: [{ id: 1 }, { id: 2 }],
      itemsPerPage: 1,
    });

    await expectDrawnAliases(["prev", "next"]);
  });
});

/** Mounts the component in a layout, which the app bar and the navigation menu need */
function mountAttached(component: Component, props: Record<string, unknown> = {}) {
  const wrapper = mount(VLayout, {
    slots: { default: () => h(component, props) },
    attachTo: document.body,
    global: { plugins: [vueTestUtilsPluginUimed()] },
  });
  wrappers.push(wrapper);

  return wrapper;
}

/**
 * Expects the page, including its overlays, to draw the icons of the given aliases, and every icon
 * on it to be drawn with a path of `@mdi/js`
 */
async function expectDrawnAliases(aliases: Icon[]) {
  await vi.runAllTimersAsync();
  const drawnIcons = [...document.querySelectorAll(".v-icon")];
  const paths = drawnIcons.map((icon) => icon.querySelector("path")?.getAttribute("d"));

  expect(paths.filter((path) => !mdiPaths.has(path ?? ""))).toEqual([]);
  expect(paths).toEqual(expect.arrayContaining(aliases.map((alias) => icons[alias])));
}
