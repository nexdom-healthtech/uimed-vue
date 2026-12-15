---
outline: deep
---

# Abas

Para organizar conteúdo em abas, são usados três componentes: `Tabs`, a linha de abas; `TabsContent`, que exibe o conteúdo da aba selecionada; e `TabsItem`, o conteúdo de cada aba.

## Uso

O `UTabs` recebe na prop `items` a lista de abas, cada uma com um `title`, o texto exibido na aba, e um `value` opcional. Logo depois dele vem o `UTabsContent`, com um `UTabsItem` para cada aba, de mesmo `value`.

O `UTabs` e o `UTabsContent` compartilham o mesmo `v-model`, que recebe o `value` da aba selecionada: é ele que liga cada aba ao seu conteúdo. Por isso:

- use a mesma variável no `v-model` dos dois componentes;
- os valores das abas devem ser únicos, e o `value` de cada `UTabsItem` deve coincidir com o da sua aba;
- coloque o `UTabsContent` logo depois do `UTabs` (ou ao lado dele, nas [abas verticais](#abas-verticais)).

Quando o `v-model` está vazio, a primeira aba é selecionada, e o `v-model` recebe o seu valor.

<demo col>
<u-tabs v-model="basicTab" :items="basicItems" data-testid="demo-tabs-basic" />
<u-tabs-content v-model="basicTab" data-testid="demo-tabs-basic-content">
  <u-tabs-item value="itens">3 itens, R$ 450,00 no total</u-tabs-item>
  <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas</u-tabs-item>
  <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis</u-tabs-item>
</u-tabs-content>
<span data-testid="demo-tabs-basic-value">Aba selecionada: {{ basicTab }}</span>
</demo>

```vue
<template>
  <u-tabs v-model="tab" :items />
  <u-tabs-content v-model="tab">
    <u-tabs-item value="itens">3 itens, R$ 450,00 no total</u-tabs-item>
    <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas</u-tabs-item>
    <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis</u-tabs-item>
  </u-tabs-content>
  Aba selecionada: {{ tab }}
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UTabs, UTabsContent, UTabsItem } from "@nexdom/uimed-vue/components";

const tab = ref<string | number>();
const items = [
  { title: "Itens", value: "itens" },
  { title: "Pagamento", value: "pagamento" },
  { title: "Entrega", value: "entrega" },
];
</script>
```

## Teclado

As abas seguem o padrão de navegação por teclado das abas na web:

- com o foco em uma aba, as setas para a esquerda e para a direita movem o foco para a aba anterior e a próxima, voltando ao início depois da última. Nas [abas verticais](#abas-verticais), são as setas para cima e para baixo;
- <kbd>Home</kbd> e <kbd>End</kbd> movem o foco para a primeira e a última aba;
- mover o foco não troca a aba selecionada: <kbd>Enter</kbd> ou <kbd>Espaço</kbd> selecionam a aba com foco.

## Conteúdo sob demanda

O conteúdo de cada aba só é montado quando a aba é aberta pela primeira vez. Depois disso, ele continua montado, apenas escondido, ao trocar de aba, mantendo o que o usuário preencheu.

> [!Warning]
> Em um formulário dividido em abas, os campos das abas que nunca foram abertas não estão montados e, por isso, não são validados.

## Abas sem `value`

O `value` é opcional. Sem ele, cada aba recebe a sua posição, a partir de `0`, e é ligada ao `UTabsItem` da mesma posição, que também fica sem `value`. Nesse caso, o `v-model` recebe a posição da aba selecionada. Use `value` em todas as abas ou em nenhuma.

<demo col>
<u-tabs v-model="indexTab" :items="indexItems" data-testid="demo-tabs-index" />
<u-tabs-content v-model="indexTab" data-testid="demo-tabs-index-content">
  <u-tabs-item>Pedidos aguardando aprovação</u-tabs-item>
  <u-tabs-item>Pedidos já entregues</u-tabs-item>
</u-tabs-content>
<span data-testid="demo-tabs-index-value">Aba selecionada: {{ indexTab }}</span>
</demo>

```vue
<template>
  <u-tabs v-model="tab" :items />
  <u-tabs-content v-model="tab">
    <u-tabs-item>Pedidos aguardando aprovação</u-tabs-item>
    <u-tabs-item>Pedidos já entregues</u-tabs-item>
  </u-tabs-content>
  Aba selecionada: {{ tab }}
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UTabs, UTabsContent, UTabsItem } from "@nexdom/uimed-vue/components";

const tab = ref<string | number>();
const items = [{ title: "Abertos" }, { title: "Concluídos" }];
</script>
```

## Muitas abas

Quando as abas não cabem na largura disponível, elas podem ser roladas para os lados. Em telas a partir de 1145px de largura, setas nas laterais da linha de abas também as rolam; em telas menores, as setas não aparecem.

<demo col>
<u-section title="Pedidos por mês" full-width>
<u-tabs v-model="monthTab" :items="months" data-testid="demo-tabs-many" />
<u-tabs-content v-model="monthTab" data-testid="demo-tabs-many-content">
  <u-tabs-item v-for="month in months" :key="month.value" :value="month.value"><u-section-content>Pedidos de {{ month.title }}</u-section-content></u-tabs-item>
</u-tabs-content>
</u-section>
</demo>

```vue
<template>
  <u-section title="Pedidos por mês" full-width>
    <u-tabs v-model="tab" :items="months" />
    <u-tabs-content v-model="tab">
      <u-tabs-item v-for="month in months" :key="month.value" :value="month.value">
        <u-section-content>Pedidos de {{ month.title }}</u-section-content>
      </u-tabs-item>
    </u-tabs-content>
  </u-section>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import {
  USection,
  USectionContent,
  UTabs,
  UTabsContent,
  UTabsItem,
} from "@nexdom/uimed-vue/components";

const tab = ref<string | number>();
const months = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
].map((title, index) => ({ title, value: index + 1 }));
</script>
```

## Abas verticais

Com a prop `vertical`, as abas ficam empilhadas em uma coluna, com o indicador da aba selecionada na borda esquerda. Coloque o `UTabsContent` ao lado delas, por exemplo na coluna seguinte de um [`URow`](./layout). Em telas estreitas, as colunas ficam uma abaixo da outra.

<demo col>
<u-row>
<u-column cols="4">
<u-tabs v-model="verticalTab" :items="orderItems" vertical data-testid="demo-tabs-vertical" />
</u-column>
<u-column cols="8">
<u-tabs-content v-model="verticalTab" data-testid="demo-tabs-vertical-content">
  <u-tabs-item value="itens">3 itens, R$ 450,00 no total</u-tabs-item>
  <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas</u-tabs-item>
  <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis</u-tabs-item>
  <u-tabs-item value="historico">Criado em 10/12/2026, aprovado em 11/12/2026</u-tabs-item>
  <u-tabs-item value="observacoes">Nenhuma observação</u-tabs-item>
</u-tabs-content>
</u-column>
</u-row>
</demo>

```vue
<template>
  <u-row>
    <u-column cols="4">
      <u-tabs v-model="tab" :items vertical />
    </u-column>
    <u-column cols="8">
      <u-tabs-content v-model="tab">
        <u-tabs-item value="itens">3 itens, R$ 450,00 no total</u-tabs-item>
        <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas</u-tabs-item>
        <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis</u-tabs-item>
        <u-tabs-item value="historico">Criado em 10/12/2026, aprovado em 11/12/2026</u-tabs-item>
        <u-tabs-item value="observacoes">Nenhuma observação</u-tabs-item>
      </u-tabs-content>
    </u-column>
  </u-row>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UColumn, URow, UTabs, UTabsContent, UTabsItem } from "@nexdom/uimed-vue/components";

const tab = ref<string | number>();
const items = [
  { title: "Itens", value: "itens" },
  { title: "Pagamento", value: "pagamento" },
  { title: "Entrega", value: "entrega" },
  { title: "Histórico", value: "historico" },
  { title: "Observações", value: "observacoes" },
];
</script>
```

Em uma [janela modal](./dialog), passe as abas verticais na prop `tabs` do `UDialog`, com `vertical: true`: a janela as exibe junto à sua borda esquerda, com o conteúdo ao lado. Use o tamanho `large`, para que as abas e o conteúdo caibam lado a lado.

<demo>
<u-button data-testid="btn-tabs-vertical-dialog" @click="verticalDialogOpen = true">Ver pedido</u-button>
<u-dialog v-model="verticalDialogOpen" v-model:tab="verticalDialogTab" title="Pedido #1024" size="large" :tabs="{ items: orderItems, vertical: true }" :actions="verticalDialogActions" data-testid="demo-tabs-vertical-dialog">
<u-tabs-content v-model="verticalDialogTab" data-testid="demo-tabs-vertical-dialog-content">
  <u-tabs-item value="itens">3 itens, R$ 450,00 no total.</u-tabs-item>
  <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas.</u-tabs-item>
  <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis.</u-tabs-item>
  <u-tabs-item value="historico">Criado em 10/12/2026, aprovado em 11/12/2026.</u-tabs-item>
  <u-tabs-item value="observacoes">Nenhuma observação.</u-tabs-item>
</u-tabs-content>
</u-dialog>
</demo>

```vue
<template>
  <u-button @click="open = true">Ver pedido</u-button>
  <u-dialog
    v-model="open"
    v-model:tab="tab"
    title="Pedido #1024"
    size="large"
    :tabs="{ items, vertical: true }"
    :actions
  >
    <u-tabs-content v-model="tab">
      <u-tabs-item value="itens">3 itens, R$ 450,00 no total.</u-tabs-item>
      <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas.</u-tabs-item>
      <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis.</u-tabs-item>
      <u-tabs-item value="historico">Criado em 10/12/2026, aprovado em 11/12/2026.</u-tabs-item>
      <u-tabs-item value="observacoes">Nenhuma observação.</u-tabs-item>
    </u-tabs-content>
  </u-dialog>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import { UButton, UDialog, UTabsContent, UTabsItem } from "@nexdom/uimed-vue/components";

type DialogAction = NonNullable<ComponentProps<typeof UDialog>["actions"]>[number];

const open = ref(false);
const tab = ref<string | number>();
const items = [
  { title: "Itens", value: "itens" },
  { title: "Pagamento", value: "pagamento" },
  { title: "Entrega", value: "entrega" },
  { title: "Histórico", value: "historico" },
  { title: "Observações", value: "observacoes" },
];

const actions: DialogAction[] = [{ label: "Fechar", onClick: () => (open.value = false) }];
</script>
```

## Em uma janela

As abas também organizam o conteúdo de uma [janela modal](./dialog). Passe-as na prop `tabs` do `UDialog`, que recebe as mesmas props do `UTabs` e as exibe entre o título e o conteúdo, fixas enquanto o conteúdo rola. A aba selecionada fica no `v-model:tab` da janela, e o `UTabsContent`, com o mesmo `v-model`, vai no conteúdo. Ao abrir, a janela coloca o foco na primeira aba.

<demo>
<u-button data-testid="btn-tabs-dialog" @click="dialogOpen = true">Ver pedido</u-button>
<u-dialog v-model="dialogOpen" v-model:tab="dialogTab" title="Pedido #1024" :tabs="{ items: basicItems }" :actions="dialogActions" data-testid="demo-tabs-dialog">
<u-tabs-content v-model="dialogTab" data-testid="demo-tabs-dialog-content">
  <u-tabs-item value="itens">3 itens, R$ 450,00 no total.</u-tabs-item>
  <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas.</u-tabs-item>
  <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis.</u-tabs-item>
</u-tabs-content>
</u-dialog>
</demo>

```vue
<template>
  <u-button @click="open = true">Ver pedido</u-button>
  <u-dialog v-model="open" v-model:tab="tab" title="Pedido #1024" :tabs="{ items }" :actions>
    <u-tabs-content v-model="tab">
      <u-tabs-item value="itens">3 itens, R$ 450,00 no total.</u-tabs-item>
      <u-tabs-item value="pagamento">Cartão de crédito, em 3 parcelas.</u-tabs-item>
      <u-tabs-item value="entrega">Previsão de entrega em 5 dias úteis.</u-tabs-item>
    </u-tabs-content>
  </u-dialog>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import { UButton, UDialog, UTabsContent, UTabsItem } from "@nexdom/uimed-vue/components";

type DialogAction = NonNullable<ComponentProps<typeof UDialog>["actions"]>[number];

const open = ref(false);
const tab = ref<string | number>();
const items = [
  { title: "Itens", value: "itens" },
  { title: "Pagamento", value: "pagamento" },
  { title: "Entrega", value: "entrega" },
];

const actions: DialogAction[] = [{ label: "Fechar", onClick: () => (open.value = false) }];
</script>
```

## Ver também

Consulte a referência de API do [UTabs](../../api/components/tabs), do [UTabsContent](../../api/components/tabs-content) e do [UTabsItem](../../api/components/tabs-item) para a lista completa de props, eventos e slots.

<script lang="ts" setup>
  import { ref } from "vue"
  import type { ComponentProps } from "vue-component-type-helpers";
  import {
    UButton,
    UColumn,
    UDialog,
    URow,
    USection,
    USectionContent,
    UTabs,
    UTabsContent,
    UTabsItem,
  } from "../../../dist/components.js"

  type DialogAction = NonNullable<ComponentProps<typeof UDialog>["actions"]>[number];

  const basicTab = ref<string | number>();
  const basicItems = [
    { title: "Itens", value: "itens" },
    { title: "Pagamento", value: "pagamento" },
    { title: "Entrega", value: "entrega" },
  ];

  const indexTab = ref<string | number>();
  const indexItems = [{ title: "Abertos" }, { title: "Concluídos" }];

  const monthTab = ref<string | number>();
  const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ].map((title, index) => ({ title, value: index + 1 }));

  const verticalTab = ref<string | number>();
  const orderItems = [
    { title: "Itens", value: "itens" },
    { title: "Pagamento", value: "pagamento" },
    { title: "Entrega", value: "entrega" },
    { title: "Histórico", value: "historico" },
    { title: "Observações", value: "observacoes" },
  ];

  const verticalDialogOpen = ref(false);
  const verticalDialogTab = ref<string | number>();
  const verticalDialogActions: DialogAction[] = [
    { label: "Fechar", onClick: () => (verticalDialogOpen.value = false) },
  ];

  const dialogOpen = ref(false);
  const dialogTab = ref<string | number>();
  const dialogActions: DialogAction[] = [{ label: "Fechar", onClick: () => (dialogOpen.value = false) }];
</script>
