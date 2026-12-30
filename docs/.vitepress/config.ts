import { defineConfig } from "vitepress";
import { groupIconMdPlugin, groupIconVitePlugin } from "vitepress-plugin-group-icons";
import { vitePluginUimed } from "../../dist/plugins.js";

const pkg = require("../../package.json");
const releaseYear = 2026;
const currentYear = new Date().getFullYear();
const currentYearText = currentYear > releaseYear ? `-${currentYear}` : "";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  lang: "pt-BR",
  title: "UIMed-Vue | NEXDOM",
  base: "/uimed-vue/",
  head: [["link", { rel: "icon", href: "/uimed-vue/favicon.svg" }]],
  description: "Um template para a criação validando de libs NEXDOM.",
  lastUpdated: true,
  cleanUrls: true,
  sitemap: {
    hostname: "https://nexdom-healthtech.github.io/uimed-vue/",
  },
  markdown: {
    container: {
      infoLabel: "INFORMAÇÃO",
      noteLabel: "INFORMAÇÃO",
      tipLabel: "DICA",
      warningLabel: "AVISO",
      dangerLabel: "ATENÇÃO",
      detailsLabel: "DETALHES",
      importantLabel: "IMPORTANTE",
      cautionLabel: "ATENÇÃO",
    },
    config(md) {
      md.use(groupIconMdPlugin);
    },
  },
  vite: {
    plugins: [vitePluginUimed(), groupIconVitePlugin()],
    ssr: {
      noExternal: [/\.css$/, /^vuetify/],
    },
  },
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: "/favicon.svg",
    siteTitle: "UIMed-Vue",
    darkModeSwitchLabel: "Tema Escuro",
    darkModeSwitchTitle: "Mudar para Modo Escuro",
    lightModeSwitchTitle: "Mudar para Modo Claro",
    returnToTopLabel: "Retornar ao topo",
    outline: { label: "Nesta página" },
    docFooter: { prev: "Anterior", next: "Próximo" },
    search: {
      provider: "local",
      options: {
        translations: {
          button: { buttonText: "Buscar" },
          modal: {
            noResultsText: "Nenhum resultado encontrado para",
            resetButtonTitle: "Limpar",
            displayDetails: "Exibir detalhes",
            footer: { navigateText: "Navegar", selectText: "Selecionar", closeText: "Fechar" },
          },
        },
      },
    },
    lastUpdated: { text: "Atualizado em" },
    editLink: {
      text: "Edite esta página no GitHub",
      pattern: "https://github.com/nexdom-healthtech/uimed-vue/edit/main/docs/:path",
    },
    notFound: {
      title: "PÁGINA NÃO ENCONTRADA",
      linkText: "Me leve para casa",
      quote: "Mas se você não mudar de direção e continuar procurando, pode acabar onde está indo.",
    },
    nav: [
      { text: "Guia", link: "/guide/", activeMatch: "/guide/" },
      { text: "API", link: "/api/", activeMatch: "/api/" },
      {
        text: `v${pkg.version}`,
        items: [
          {
            text: "Releases",
            link: "https://github.com/nexdom-healthtech/uimed-vue/releases",
          },
          {
            text: "Contribuindo",
            link: "https://github.com/nexdom-healthtech/uimed-vue/blob/main/CONTRIBUTING.md",
          },
        ],
      },
    ],
    sidebar: {
      "/guide/": [
        {
          text: "Introdução",
          items: [
            { text: "O que é UIMed-Vue?", link: "/guide/" },
            { text: "Iniciando", link: "/guide/getting-started" },
            { text: "Ícones", link: "/guide/icons" },
            { text: "Testes Unitários", link: "/guide/unit-testing" },
            { text: "Migrando da v2 para v3", link: "/guide/migration-v2-to-v3" },
          ],
        },
        {
          text: "Componentes",
          collapsed: false,
          items: [
            {
              text: "Conteúdo",
              items: [
                { text: "Componente base", link: "/guide/components/main" },
                { text: "Transição de páginas", link: "/guide/components/page-transition" },
                { text: "Componentes de layout", link: "/guide/components/layout" },
                { text: "Agrupador de Conteúdo", link: "/guide/components/section" },
                { text: "Conteúdo Expansível", link: "/guide/components/details" },
                { text: "Janelas modais", link: "/guide/components/dialog" },
                { text: "Alertas", link: "/guide/components/alert" },
                { text: "Painéis laterais", link: "/guide/components/side-content" },
                { text: "Diagramas", link: "/guide/components/diagram" },
                { text: "Imagens", link: "/guide/components/img" },
                { text: "Abas", link: "/guide/components/tabs" },
                { text: "Etapas", link: "/guide/components/steps" },
              ],
            },
            {
              text: "Campos e formulários",
              items: [
                { text: "Caixas de seleção", link: "/guide/components/checkbox" },
                { text: "Campos com máscara", link: "/guide/components/mask-field" },
                {
                  text: "Campos com preenchimento automático",
                  link: "/guide/components/autocomplete-field",
                },
                { text: "Campos de código", link: "/guide/components/otp-field" },
                { text: "Campos de arquivo", link: "/guide/components/file-field" },
                { text: "Campos de data e hora", link: "/guide/components/date-time-field" },
                { text: "Campos de opções", link: "/guide/components/radio" },
                { text: "Campos de texto", link: "/guide/components/text-field" },
                { text: "Formulários", link: "/guide/components/form" },
              ],
            },
            {
              text: "Ações",
              items: [
                { text: "Botões", link: "/guide/components/button" },
                { text: "Botões de ícone", link: "/guide/components/icon-button" },
                { text: "Dicas", link: "/guide/components/tip" },
                { text: "Links", link: "/guide/components/link" },
              ],
            },
            {
              text: "Dados",
              items: [
                { text: "Chips", link: "/guide/components/chips" },
                { text: "Listagem", link: "/guide/components/data-set" },
                { text: "Tabela", link: "/guide/components/table" },
                { text: "Tabela avançada", link: "/guide/components/advanced-table" },
              ],
            },
          ],
        },
        {
          text: "Composables",
          collapsed: false,
          items: [
            {
              text: "Diálogos",
              items: [
                { text: "Toasts", link: "/guide/composables/use-toast" },
                { text: "Run or toast", link: "/guide/composables/use-run-or-toast" },
                { text: "Diálogos", link: "/guide/composables/use-dialog" },
                { text: "Confirmações", link: "/guide/composables/use-confirm" },
              ],
            },
            {
              text: "Navegação",
              items: [
                {
                  text: "Alterações não salvas",
                  link: "/guide/composables/use-unsaved-changes",
                },
              ],
            },
          ],
        },
      ],
      "/api/": [
        {
          text: "Componentes",
          collapsed: false,
          items: [
            { text: "UAdvancedTable", link: "/api/components/advanced-table" },
            { text: "UAlert", link: "/api/components/alert" },
            { text: "UAutocompleteField", link: "/api/components/autocomplete-field" },
            { text: "UButton", link: "/api/components/button" },
            { text: "UCheckbox", link: "/api/components/checkbox" },
            { text: "UChips", link: "/api/components/chips" },
            { text: "UDateTimeField", link: "/api/components/date-time-field" },
            {
              text: "Content Area",
              collapsed: false,
              items: [
                { text: "USection", link: "/api/components/sections/section" },
                { text: "USectionContent", link: "/api/components/sections/section-content" },
              ],
            },
            {
              text: "Data Set",
              collapsed: false,
              items: [
                { text: "UDataSet", link: "/api/components/data-sets/data-set" },
                { text: "UDataSetItem", link: "/api/components/data-sets/data-set-item" },
              ],
            },
            {
              text: "Details",
              collapsed: false,
              items: [
                { text: "UDetails", link: "/api/components/details" },
                { text: "UDetailsItem", link: "/api/components/details-item" },
              ],
            },
            { text: "UDiagram", link: "/api/components/diagram" },
            { text: "UDialog", link: "/api/components/dialog" },
            { text: "UFileField", link: "/api/components/file-field" },
            { text: "UForm", link: "/api/components/form" },
            {
              text: "UGrid",
              collapsed: false,
              items: [
                { text: "UContainer", link: "/api/components/grid/container" },
                { text: "URow", link: "/api/components/grid/row" },
                { text: "UColumn", link: "/api/components/grid/column" },
              ],
            },
            { text: "UIconButton", link: "/api/components/icon-button" },
            { text: "UImg", link: "/api/components/img" },
            { text: "ULink", link: "/api/components/link" },
            { text: "UMain", link: "/api/components/main" },
            { text: "UMaskField", link: "/api/components/mask-field" },
            { text: "UOtpField", link: "/api/components/otp-field" },
            { text: "UPageTransition", link: "/api/components/page-transition" },
            { text: "URadio", link: "/api/components/radio" },
            {
              text: "Steps",
              collapsed: false,
              items: [
                { text: "USteps", link: "/api/components/steps" },
                { text: "UStepsContent", link: "/api/components/steps-content" },
                { text: "UStepsItem", link: "/api/components/steps-item" },
              ],
            },
            { text: "USideContent", link: "/api/components/side-content" },
            { text: "UTable", link: "/api/components/table" },
            {
              text: "Tabs",
              collapsed: false,
              items: [
                { text: "UTabs", link: "/api/components/tabs" },
                { text: "UTabsContent", link: "/api/components/tabs-content" },
                { text: "UTabsItem", link: "/api/components/tabs-item" },
              ],
            },
            { text: "UTextField", link: "/api/components/text-field" },
            { text: "UTip", link: "/api/components/tip" },
          ],
        },
        {
          text: "Composables",
          collapsed: false,
          items: [
            {
              text: "useToast",
              link: "/api/composables/use-toast",
            },
            {
              text: "useRunOrToast",
              link: "/api/composables/use-run-or-toast",
            },
            {
              text: "useDialog",
              link: "/api/composables/use-dialog",
            },
            {
              text: "useConfirm",
              link: "/api/composables/use-confirm",
            },
            {
              text: "useUnsavedChanges",
              link: "/api/composables/use-unsaved-changes",
            },
          ],
        },
      ],
    },
    socialLinks: [{ icon: "github", link: "https://github.com/nexdom-healthtech/uimed-vue" }],
    footer: {
      message: "Lançado sob licença MIT",
      copyright: `Direitos reservados © ${releaseYear}${currentYearText} NEXDOM HealthTech`,
    },
  },
});
