---
outline: deep
---

# Chips

O componente para exibir pequenos pedaços de informação, como filtros aplicados, status ou itens selecionados, se chama `Chips`. Ele exibe um conjunto de chips, um para cada item da prop `items`, com o texto da propriedade `text` de cada item. Os chips quebram linha quando não cabem na largura disponível.

Os chips são exibidos como uma lista, e leitores de tela anunciam a quantidade de chips. Eles não são clicáveis nem recebem o foco: só os seus botões de remover, quando existem, recebem.

<demo data-testid="demo-chips-basic">
<u-chips :items="basicItems" data-testid="chips-demo-basic" />
</demo>

```vue
<template>
  <u-chips :items />
</template>

<script lang="ts" setup>
import { UChips } from "@nexdom/uimed-vue/components";

const items = [{ text: "Ativos" }, { text: "Cardiologia" }, { text: "Unidade Centro" }];
</script>
```

## Propriedades

### Variantes

A prop `variant` define a variação de estilo aplicada a todos os chips: `primary`, preenchido com a cor, ou `secondary`, com contorno e texto na cor. O padrão é `primary`.

<demo data-testid="demo-chips-variants" col>
<u-chips :items="variantItems" variant="primary" data-testid="chips-demo-primary" />
<u-chips :items="variantItems" variant="secondary" data-testid="chips-demo-secondary" />
</demo>

```vue
<template>
  <u-chips :items variant="primary" />
  <u-chips :items variant="secondary" />
</template>

<script lang="ts" setup>
import { UChips } from "@nexdom/uimed-vue/components";

const items = [{ text: "Ativos" }, { text: "Cardiologia" }];
</script>
```

### Cores

A prop `color` aplica uma das cores da paleta a todos os chips: `primary`, `secondary`, `tertiary`, `positive`, `informative`, `caution` ou `danger`. O padrão é `primary`.

> [!Warning]
> A cor nunca deve ser a única forma de transmitir uma informação, já que nem todos os usuários a percebem. Chips nas cores `caution` e `danger` devem vir sempre acompanhados de uma mensagem que explique o aviso ou o erro, e o texto de cada chip deve fazer sentido sem a cor.

<demo data-testid="demo-chips-colors">
<u-chips v-for="color in colors" :key="color" :items="[{ text: color }]" :color data-testid="chips-demo-color" />
</demo>

Na variante `secondary`, o texto e o contorno usam um tom mais escuro de cada cor, para manter o contraste com o fundo.

<demo data-testid="demo-chips-colors-secondary">
<u-chips v-for="color in colors" :key="color" :items="[{ text: color }]" :color variant="secondary" data-testid="chips-demo-color-secondary" />
</demo>

```vue
<template>
  <u-chips :items="[{ text: 'Primary' }]" color="primary" />
  <u-chips :items="[{ text: 'Secondary' }]" color="secondary" />
  <u-chips :items="[{ text: 'Tertiary' }]" color="tertiary" />
  <u-chips :items="[{ text: 'Positive' }]" color="positive" />
  <u-chips :items="[{ text: 'Informative' }]" color="informative" />
  <u-chips :items="[{ text: 'Caution' }]" color="caution" />
  <u-chips :items="[{ text: 'Danger' }]" color="danger" />
</template>

<script lang="ts" setup>
import { UChips } from "@nexdom/uimed-vue/components";
</script>
```

### Removível

A prop `closable` exibe um botão de remover em cada chip, chamado "Remover" seguido do texto do chip (por exemplo, "Remover Cardiologia"). Ao clicar nele, o evento `close` é emitido com o item e a sua posição em `items`, a partir de `0`. Os chips não somem sozinhos: a aplicação deve remover o item de `items`.

Depois que a aplicação remove o item, o foco vai para o botão de remover do próximo chip, ou do último, quando o chip removido era o último. Se a aplicação não remover o item, o foco continua no botão. Quando não resta nenhum chip, o foco volta para a página: nesse caso, mova o foco para um lugar que faça sentido para o usuário, como o campo de filtro que adiciona os chips.

<demo data-testid="demo-chips-closable" col>
<u-chips :items="filters" closable data-testid="chips-demo-closable" @close="onRemoveFilter" />
<span data-testid="chips-demo-closable-count">{{ filters.length }} filtro(s) aplicado(s)</span>
</demo>

```vue
<template>
  <u-chips :items="filters" closable @close="onRemoveFilter" />
  <span>{{ filters.length }} filtro(s) aplicado(s)</span>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UChips } from "@nexdom/uimed-vue/components";

const filters = ref([
  { text: "Ativos" },
  { text: "Cardiologia" },
  { text: "Unidade Centro" },
  { text: "2026" },
]);

function onRemoveFilter(_filter: { text: string }, index: number) {
  filters.value.splice(index, 1);
}
</script>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-chips :items="playgroundItems" :variant="playgroundActions.variant.value" :color="playgroundActions.color.value" :closable="playgroundActions.closable.value" data-testid="chips-preview" />
</playground>

## Ver também

Consulte a referência de [API do UChips](../../api/components/chips) para a lista completa de props e eventos.

<script lang="ts" setup>
import { ref } from "vue";
import { UChips } from "../../../dist/components.js";
import type { ComponentProps } from "vue-component-type-helpers";

type Props = ComponentProps<typeof UChips>;

const basicItems = [{ text: "Ativos" }, { text: "Cardiologia" }, { text: "Unidade Centro" }];
const variantItems = [{ text: "Ativos" }, { text: "Cardiologia" }];

const colors: Array<NonNullable<Props["color"]>> = ["primary", "secondary", "tertiary", "positive", "informative", "caution", "danger"];

const filters = ref([{ text: "Ativos" }, { text: "Cardiologia" }, { text: "Unidade Centro" }, { text: "2026" }]);

function onRemoveFilter(_filter: { text: string }, index: number) {
  filters.value.splice(index, 1);
}

const playgroundItems = [{ text: "Ativos" }, { text: "Cardiologia" }, { text: "Unidade Centro" }];
const playgroundVariantOptions: Array<Props["variant"]> = ["primary", "secondary"];

const playgroundActions = ref({
  variant: {
    type: "combobox",
    label: "Variante",
    value: playgroundVariantOptions[0],
    dataTestid: "chips-playground-variant",
    items: playgroundVariantOptions,
  },
  color: {
    type: "combobox",
    label: "Cor",
    value: colors[0],
    dataTestid: "chips-playground-color",
    items: colors,
  },
  closable: {
    type: "checkbox",
    value: false,
    label: "Removível",
    dataTestid: "chips-playground-closable",
  },
});
</script>
