import type { ButtonProps } from "@/components/button/types.ts";
import type { TabsProps } from "@/components/tabs/types.ts";

export type DialogSize = "small" | "medium" | "large";

/**
 * Props exposed by the {@link Dialog} component. Every dialog displays a "Fechar" button at the top
 * right of its title, which closes it as `Esc` and a click outside do.
 */
export type DialogProps = {
  /**
   * Plain text displayed as the dialog's title, in a single line. HTML isn't interpreted.
   * Also used as the dialog's accessible name. Without it, the content is the accessible name.
   */
  title?: string;

  /**
   * Buttons displayed at the bottom of the dialog, right-aligned, in the given order.
   * Place the main action last. When undefined or empty, no actions area is rendered.
   * Clicking an action doesn't close the dialog: set `v-model` to `false` in `onClick`.
   * While any action is `loading`, the user can't close the dialog with the "Fechar" button at its
   * top right, `Esc`, a click outside or the browser's back button, but setting `v-model` to
   * `false` still closes it.
   */
  actions?: DialogButtonAction[];

  /**
   * Maximum width of the dialog.
   * One of `small` (400px), `medium` (560px), or `large` (800px).
   * @default "medium"
   */
  size?: DialogSize;

  /**
   * Tabs displayed between the title and the content, with the same props as `UTabs`. They stay in
   * place while the content scrolls, or beside it when `vertical`. Bind the selected tab with
   * `v-model:tab`, and place a `UTabsContent` with the same `v-model` in the default slot.
   *
   * @example
   * ```vue
   * <template>
   *   <u-dialog v-model="open" v-model:tab="tab" title="Pedido" :tabs="{ items: [{ title: 'Itens', value: 'itens' }, { title: 'Entrega', value: 'entrega' }] }">
   *     <u-tabs-content v-model="tab">
   *       <u-tabs-item value="itens">Itens</u-tabs-item>
   *       <u-tabs-item value="entrega">Entrega</u-tabs-item>
   *     </u-tabs-content>
   *   </u-dialog>
   * </template>
   * ```
   */
  tabs?: Omit<TabsProps, "dataTestid">;

  /**
   * Component id to use on automated tests.
   */
  dataTestid?: string;
};

/**
 * A single action rendered inside {@link Dialog}'s actions area. Same shape as `USection`'s
 * actions. While it's `loading`, the user can't close the dialog, but setting `v-model` to `false` still does.
 */
export interface DialogButtonAction extends ButtonProps {
  /**
   * Text displayed on the action button.
   */
  label: string;

  /**
   * Called when the action button is clicked. Not called while the action is `disabled` or
   * `loading`. The dialog stays open.
   */
  onClick?: (event: MouseEvent) => void;
}

/**
 * Options the internal `DialogHost` provides to its {@link Dialog}. Not part of the public API.
 */
export interface DialogHostContext {
  /**
   * Role of the dialog on display, `alertdialog` for confirmations. The dialog falls back to
   * `dialog` when it's `undefined`.
   */
  role: () => "dialog" | "alertdialog" | undefined;

  /**
   * Called at the end of every leave transition of the dialog, whatever closed it.
   */
  afterLeave: () => void;
}
