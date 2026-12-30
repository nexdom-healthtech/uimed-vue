import {
  computed,
  onMounted,
  shallowRef,
  toValue,
  useId,
  watch,
  type ComputedRef,
  type MaybeRefOrGetter,
  type ShallowRef,
} from "vue";
import { useTheme } from "vuetify";
import { selectedClass } from "@/utils/hierarchy-diagram.ts";

/** The font set by `src/styles/settings.scss`. Mermaid measures the texts with it, so it can't be a CSS variable */
const fontFamily = '"Unimed Sans", sans-serif';

/**
 * Draws a diagram from its Mermaid text, in the theme's colors and font, once the component mounts
 * and whenever the text changes. Until the new drawing is ready, the previous one stays. An empty
 * text draws nothing.
 *
 * Mermaid is only loaded when there's something to draw, to stay out of the apps' initial bundle.
 */
export function useDiagram(text: MaybeRefOrGetter<string>): {
  /** The drawing, as SVG markup. */
  svg: Readonly<ShallowRef<string | undefined>>;
  /** Whether the first drawing isn't ready yet, also on the server. */
  loading: ComputedRef<boolean>;
  /** Whether Mermaid failed to load or to draw the current text. */
  failed: Readonly<ShallowRef<boolean>>;
} {
  const id = useId();
  const theme = useTheme();
  // Vuetify also accepts colors as numbers and objects, but the library's theme only has CSS colors
  const colors = computed(() => theme.current.value.colors as Record<string, string>);
  const svg = shallowRef<string>();
  const failed = shallowRef(false);
  const loading = computed(() => !!toValue(text) && !svg.value && !failed.value);

  onMounted(() => {
    watch(
      () => toValue(text),
      async (current, _, onCleanup) => {
        let outdated = false;
        // The text changed, or the component unmounted, before the drawing was ready
        onCleanup(() => {
          outdated = true;
        });

        const drawing = current
          ? await draw(id, current, colors.value).catch(() => undefined)
          : undefined;
        if (outdated) return;

        svg.value = drawing;
        failed.value = !!current && !drawing;
      },
      { immediate: true },
    );
  });

  return { svg, loading, failed };
}

async function draw(id: string, text: string, colors: Record<string, string>): Promise<string> {
  const { createMermaid } = await import("mermaid");
  // An instance of its own, so it doesn't share settings with the app's use of Mermaid
  const mermaid = createMermaid();

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: "strict",
    theme: "base",
    fontFamily,
    themeVariables: {
      fontFamily,
      primaryColor: colors.surface,
      primaryBorderColor: colors.surface,
      nodeTextColor: colors["on-surface"],
      lineColor: colors.primary,
    },
    flowchart: {
      // Shrinks the drawing to the available width, up to its natural size
      useMaxWidth: true,
      // Space between the drawing and the edges of the background
      diagramPadding: 24,
      // Fits common titles in a single line, which the default of 200 breaks
      wrappingWidth: 260,
    },
  });

  const selectedStyle = `classDef ${selectedClass} stroke:${colors.primary},stroke-width:3px`;
  const { svg } = await mermaid.render(id, `${text}\n${selectedStyle}`);

  return svg;
}
