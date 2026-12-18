---
outline: deep
---

# Painéis laterais

O componente para apresentar conteúdo em um painel que desliza da direita da tela, sobre a página, se chama `SideContent`. Use-o para conteúdo relacionado à página que o usuário precisa consultar sem sair dela e sem perder a página de vista, como os filtros de uma listagem.

> [!Warning]
> Deve ser utilizado dentro do [componente base](./main) (`UMain`), que posiciona o painel na raiz da aplicação.

O painel abre e fecha pelo `v-model`. Evite apresentar muita informação nele: para conteúdos longos ou que exigem toda a atenção do usuário, prefira uma [janela modal](./dialog).

## Uso

A prop `title` define o título do painel, em texto simples e em uma única linha (títulos longos são cortados com reticências), e o conteúdo vai no slot padrão. Todo painel apresenta, no canto superior direito, um botão "Fechar" com o ícone "x". A prop `actions` define os botões exibidos no rodapé, alinhados à direita, nesta ordem, como as ações do [agrupador de conteúdo](./section): uma ação sem `variant` é `primary`. Coloque a ação principal por último.

Clicar em uma ação **não fecha** o painel: feche-o no `onClick`, alterando o `v-model` para `false`.

O painel tem 400px de largura e ocupa a altura da tela abaixo do menu superior, sobre o conteúdo e o rodapé da página. Em celulares, onde 400px não cabem, ocupa toda a largura da tela.

No exemplo, o painel edita uma cópia dos filtros, feita ao abri-lo: "Aplicar" copia os filtros para a listagem e fecha o painel, "Limpar filtros" volta a cópia aos valores padrão, e fechar o painel de outra forma descarta o que foi mudado.

<demo contained clipped data-testid="demo-filters" unpadded>
<u-main :appBar :footer>
<u-row>
<u-column cols="auto">
<u-button variant="secondary" data-testid="btn-filters" @click="openFilters">Filtros</u-button>
</u-column>
</u-row>
<p data-testid="filters-result">Situação: {{ applied.status }} · Somente incompletos: {{ applied.incomplete ? "sim" : "não" }}</p>
<u-side-content v-model="filtersOpen" title="Filtros" :actions="filterActions" data-testid="side-content-filters">
<u-autocomplete-field v-model="draft.status" label="Situação" :items="statuses" data-testid="field-status" />
<u-checkbox v-model="draft.incomplete" label="Somente incompletos" data-testid="field-incomplete" />
</u-side-content>
</u-main>
</demo>

```vue
<template>
  <u-main :appBar :footer>
    <u-button variant="secondary" @click="openFilters">Filtros</u-button>
    <p>
      Situação: {{ applied.status }} · Somente incompletos:
      {{ applied.incomplete ? "sim" : "não" }}
    </p>
    <u-side-content v-model="open" title="Filtros" :actions>
      <u-autocomplete-field v-model="draft.status" label="Situação" :items="statuses" />
      <u-checkbox v-model="draft.incomplete" label="Somente incompletos" />
    </u-side-content>
  </u-main>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import {
  UAutocompleteField,
  UButton,
  UCheckbox,
  UMain,
  USideContent,
} from "@nexdom/uimed-vue/components";

type SideContentAction = NonNullable<ComponentProps<typeof USideContent>["actions"]>[number];

interface Filters {
  status: string;
  incomplete: boolean;
}

const appBar = { title: "Consulta de Unimeds" };
const footer = { description: "Unimed" };
const statuses = ["Ativa", "Inativa", "Todas"];
const defaults: Filters = { status: "Ativa", incomplete: false };

const open = ref(false);
const applied = ref<Filters>({ ...defaults });
const draft = ref<Filters>({ ...defaults });

const actions: SideContentAction[] = [
  {
    label: "Limpar filtros",
    variant: "secondary",
    onClick: () => (draft.value = { ...defaults }),
  },
  { label: "Aplicar", onClick: apply },
];

function openFilters() {
  draft.value = { ...applied.value };
  open.value = true;
}

function apply() {
  applied.value = { ...draft.value };
  open.value = false;
}
</script>
```

### Fechando o painel

Além das ações, o usuário pode fechar o painel pelo botão "Fechar" no canto superior direito, pela tecla `Esc` ou clicando fora dele, como em uma [janela modal](./dialog). Com a lista de um campo de preenchimento automático aberta, o `Esc` fecha primeiro a lista.

O botão "voltar" do navegador também fecha o painel, sem sair da página, em aplicações que usam o [Vue Router](https://router.vuejs.org/). Uma navegação feita pela aplicação (por um link dentro do painel, por exemplo) acontece normalmente e fecha o painel.

<demo contained clipped data-testid="demo-closing" unpadded>
<u-main>
<u-row>
<u-column cols="auto">
<u-button data-testid="btn-closing" @click="closingOpen = true">Abrir painel</u-button>
</u-column>
</u-row>
<p data-testid="closing-state">v-model: {{ closingOpen }}</p>
<u-side-content v-model="closingOpen" title="Fechando o painel" data-testid="side-content-closing">
Feche este painel pelo botão "Fechar", pela tecla <code>Esc</code> ou clicando fora dele.
</u-side-content>
</u-main>
</demo>

```vue
<template>
  <u-main>
    <u-button @click="open = true">Abrir painel</u-button>
    <p>v-model: {{ open }}</p>
    <u-side-content v-model="open" title="Fechando o painel">
      Feche este painel pelo botão "Fechar", pela tecla <code>Esc</code> ou clicando fora dele.
    </u-side-content>
  </u-main>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UMain, USideContent } from "@nexdom/uimed-vue/components";

const open = ref(false);
</script>
```

### Foco

Ao abrir, o painel coloca o foco no primeiro elemento focável do conteúdo, como um campo de formulário, ou, se não houver, na primeira ação. O botão "Fechar" só recebe o foco inicial quando é o único elemento focável do painel. Enquanto o painel está aberto, a tecla `Tab` circula apenas entre os elementos dele. Ao fechar, o foco volta ao elemento que estava focado antes de o painel abrir, como o botão que o abriu.

O título é o nome acessível do painel, anunciado por leitores de tela ao abri-lo.

## Propriedades

### Conteúdo longo

Quando o conteúdo não cabe na tela, apenas ele rola: o título, o botão "Fechar" e as ações continuam visíveis.

<demo contained clipped data-testid="demo-long" unpadded>
<u-main>
<u-row>
<u-column cols="auto">
<u-button data-testid="btn-long" @click="longOpen = true">Ver unidades</u-button>
</u-column>
</u-row>
<u-side-content v-model="longOpen" title="Unidades" :actions="longActions" data-testid="side-content-long">
<u-checkbox v-for="index in 30" :key="index" :label="`Unidade ${index}`" :data-testid="`long-item-${index}`" />
</u-side-content>
</u-main>
</demo>

```vue
<template>
  <u-main>
    <u-button @click="open = true">Ver unidades</u-button>
    <u-side-content v-model="open" title="Unidades" :actions>
      <u-checkbox v-for="index in 30" :key="index" :label="`Unidade ${index}`" />
    </u-side-content>
  </u-main>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import { UButton, UCheckbox, UMain, USideContent } from "@nexdom/uimed-vue/components";

type SideContentAction = NonNullable<ComponentProps<typeof USideContent>["actions"]>[number];

const open = ref(false);

const actions: SideContentAction[] = [{ label: "Fechar", onClick: () => (open.value = false) }];
</script>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions" unpadded>
<u-main>
<u-row>
<u-column cols="auto">
<u-button data-testid="side-content-playground-open" @click="playgroundOpen = true">Abrir painel</u-button>
</u-column>
</u-row>
<u-side-content
  v-model="playgroundOpen"
  :title="playgroundActions.title.value"
  :actions="playgroundActions.showActions.value ? playgroundSideContentActions : undefined"
  data-testid="side-content-playground"
>
{{ playgroundActions.content.value }}
</u-side-content>
</u-main>
</playground>

## Ver também

- Consulte a referência de [API do USideContent](../../api/components/side-content) para a lista completa de props, eventos e slots.
- Para conteúdo que exige toda a atenção do usuário, use uma [janela modal](./dialog).

<script lang="ts" setup>
  import { ref } from "vue";
  import type { ComponentProps } from "vue-component-type-helpers";
  import {
    UAutocompleteField,
    UButton,
    UCheckbox,
    UColumn,
    UMain,
    URow,
    USideContent,
  } from "../../../dist/components.js";

  type SideContentAction = NonNullable<ComponentProps<typeof USideContent>["actions"]>[number];

  interface Filters {
    status: string;
    incomplete: boolean;
  }

  const appBar = { title: "Consulta de Unimeds" };
  const footer = { description: "Unimed" };
  const statuses = ["Ativa", "Inativa", "Todas"];
  const defaults: Filters = { status: "Ativa", incomplete: false };

  const filtersOpen = ref(false);
  const applied = ref<Filters>({ ...defaults });
  const draft = ref<Filters>({ ...defaults });
  const filterActions: SideContentAction[] = [
    { label: "Limpar filtros", variant: "secondary", onClick: () => (draft.value = { ...defaults }) },
    { label: "Aplicar", onClick: apply },
  ];

  function openFilters() {
    draft.value = { ...applied.value };
    filtersOpen.value = true;
  }

  function apply() {
    applied.value = { ...draft.value };
    filtersOpen.value = false;
  }

  const closingOpen = ref(false);

  const longOpen = ref(false);
  const longActions: SideContentAction[] = [{ label: "Fechar", onClick: () => (longOpen.value = false) }];

  const playgroundOpen = ref(false);
  const playgroundSideContentActions: SideContentAction[] = [
    { label: "Limpar filtros", variant: "secondary", onClick: () => {} },
    { label: "Aplicar", onClick: () => (playgroundOpen.value = false) },
  ];

  const playgroundActions = ref({
    title: {
      type: "text",
      label: "Título",
      value: "Filtros",
      dataTestid: "side-content-playground-title",
    },
    content: {
      type: "text",
      label: "Conteúdo",
      value: "Teste o componente SideContent com diferentes combinações de props",
      dataTestid: "side-content-playground-content",
    },
    showActions: {
      type: "checkbox",
      value: true,
      label: "Exibir ações",
      dataTestid: "side-content-playground-actions",
    },
  });
</script>
