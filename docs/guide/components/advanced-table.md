---
outline: deep
---

# Tabela avançada

O componente `AdvancedTable` apresenta registros em uma tabela de dados, com um registro por linha e uma propriedade por coluna. Ele é indicado para consultas em que cada registro tem muitas informações, como as filas e os cadastros de um ERP, que não caberiam no cartão de uma [listagem](./data-set).

Além da tabela, ele oferece ordenação pelas colunas, paginação, pesquisa, ações sobre cada registro e a seleção de vários registros com ações sobre eles. Para apenas apresentar dados, sem essas interações, prefira a [tabela](./table).

## Propriedades

### Colunas e itens

A prop `headers` define as colunas da tabela, na ordem em que são exibidas. Cada coluna informa a propriedade do registro que ela apresenta (`key`) e o texto do seu cabeçalho (`title`). A prop `items` define os registros, um por linha.

As colunas ocupam toda a largura da tabela, que cresce conforme o conteúdo de cada linha.

<demo col>
<u-advanced-table :headers="colunas" :items="fila.slice(0, 3)" data-testid="demo-advanced-table-items" />
</demo>

```vue
<template>
  <u-advanced-table :headers="colunas" :items="fila" />
</template>

<script lang="ts" setup>
import type { ComponentProps } from "vue-component-type-helpers";
import { UAdvancedTable } from "@nexdom/uimed-vue/components";

const fila = [
  {
    id: 1,
    processo: "Cadastro de beneficiário",
    sistema: "Portal",
    situacao: "Erro",
    tentativas: 3,
  },
  {
    id: 2,
    processo: "Autorização de exame",
    sistema: "Prestador",
    situacao: "Pendente",
    tentativas: 1,
  },
  {
    id: 3,
    processo: "Envio de fatura",
    sistema: "Financeiro",
    situacao: "Concluído",
    tentativas: 1,
  },
];

// Declaradas fora do template, as colunas precisam do tipo da prop, que só aceita
// propriedades dos registros em `key`
const colunas: ComponentProps<typeof UAdvancedTable<(typeof fila)[number]>>["headers"] = [
  { key: "processo", title: "Processo" },
  { key: "sistema", title: "Sistema" },
  { key: "situacao", title: "Situação" },
  { key: "tentativas", title: "Tentativas" },
];
</script>
```

### Ordenação

Todas as colunas podem ser ordenadas: clique no cabeçalho de uma coluna para ordenar os registros por ela, de forma crescente, e clique novamente para inverter a ordem. Um terceiro clique volta à ordem original.

A prop `sortBy` define a ordenação inicial, por uma ou mais colunas, com a direção de cada uma: `"asc"` (crescente) ou `"desc"` (decrescente). Ela vale apenas para a exibição inicial: os cliques nos cabeçalhos a alteram depois.

<demo col>
<u-advanced-table :headers="colunas" :items="fila.slice(0, 4)" :sort-by="[{ key: 'tentativas', order: 'desc' }]" data-testid="demo-advanced-table-sort" />
</demo>

```vue
<template>
  <u-advanced-table
    :headers="colunas"
    :items="fila"
    :sort-by="[{ key: 'tentativas', order: 'desc' }]"
  />
</template>
```

### Paginação

Os registros são divididos em páginas de acordo com a prop `itemsPerPage`, que por padrão apresenta até `10` registros por página. Os controles de paginação ficam abaixo da tabela, à direita, e só são exibidos quando há mais de uma página.

A página atual pode ser acompanhada, ou alterada, por meio do `v-model:page`, que inicia na primeira página.

<demo col>
<u-advanced-table v-model:page="paginaAtual" :headers="colunas" :items="fila" :items-per-page="5" data-testid="demo-advanced-table-pagination" />
<span data-testid="demo-advanced-table-pagination-page">Página atual: {{ paginaAtual }}</span>
</demo>

```vue
<template>
  <u-advanced-table
    v-model:page="paginaAtual"
    :headers="colunas"
    :items="fila"
    :items-per-page="5"
  />
  Página atual: {{ paginaAtual }}
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAdvancedTable } from "@nexdom/uimed-vue/components";

const paginaAtual = ref(1);
</script>
```

### Pesquisa

A tabela não exibe um campo de pesquisa: ele fica na tela, junto aos demais filtros, e o texto pesquisado é informado na prop `search`. Apenas os registros que contêm o texto, sem diferenciar maiúsculas e minúsculas, são exibidos. Todas as propriedades dos registros são consideradas, inclusive as que não têm coluna, e a tabela volta para a primeira página a cada nova pesquisa.

Quando não há registros, a tabela exibe "Nenhum registro encontrado.". Quando há registros, mas nenhum contém o texto pesquisado, ela exibe "Nenhum resultado para a pesquisa.".

<demo col>
<u-text-field v-model="pesquisa" type="search" label="Pesquisar" data-testid="demo-advanced-table-search-field" />
<u-advanced-table :headers="colunas" :items="fila" :items-per-page="5" :search="pesquisa" data-testid="demo-advanced-table-search" />
</demo>

```vue
<template>
  <u-text-field v-model="pesquisa" type="search" label="Pesquisar" />
  <u-advanced-table :headers="colunas" :items="fila" :items-per-page="5" :search="pesquisa" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAdvancedTable, UTextField } from "@nexdom/uimed-vue/components";

const pesquisa = ref("");
</script>
```

### Ações dos registros

A prop `itemActions` define as ações sobre cada registro, como alterar ou excluir. Elas são exibidas como botões de ícone sem preenchimento (a variante `secondary` dos [botões de ícone](./icon-button)) na coluna "Ações", no fim de cada linha. Cada ação informa o ícone (`icon`), um dos [ícones disponíveis](../icons), o texto (`label`), exibido em uma dica ao passar o mouse ou focar o botão e lido por leitores de tela como o nome do botão, a cor (`color`), opcional, e a função chamada com o registro da linha (`onClick`).

Para exibir ações diferentes em cada registro, informe uma função que recebe o registro e retorna as suas ações. No exemplo, apenas os registros com erro podem ser corrigidos.

<demo col>
<u-advanced-table :headers="colunas" :items="fila.slice(0, 3)" :item-actions="acoesDoRegistro" data-testid="demo-advanced-table-item-actions" />
<span data-testid="demo-advanced-table-item-actions-last">Última ação: {{ ultimaAcao }}</span>
</demo>

```vue
<template>
  <u-advanced-table :headers="colunas" :items="fila" :item-actions="acoesDoRegistro" />
</template>

<script lang="ts" setup>
import type { ComponentProps } from "vue-component-type-helpers";
import { UAdvancedTable } from "@nexdom/uimed-vue/components";

type Registro = (typeof fila)[number];
type AcoesDoRegistro = Extract<
  NonNullable<ComponentProps<typeof UAdvancedTable<Registro>>["itemActions"]>,
  unknown[]
>;

function acoesDoRegistro(registro: Registro): AcoesDoRegistro {
  const acoes: AcoesDoRegistro = [
    { icon: "delete", label: "Excluir", color: "danger", onClick: excluir },
  ];
  if (registro.situacao === "Erro") {
    acoes.unshift({ icon: "edit", label: "Corrigir", onClick: corrigir });
  }
  return acoes;
}

function corrigir(registro: Registro) {
  // ...
}

function excluir(registro: Registro) {
  // ...
}
</script>
```

Quando as ações são as mesmas em todos os registros, informe a lista diretamente:

```vue
<template>
  <u-advanced-table
    :headers="colunas"
    :items="fila"
    :item-actions="[
      { icon: 'edit', label: 'Alterar', onClick: alterar },
      { icon: 'delete', label: 'Excluir', color: 'danger', onClick: excluir },
    ]"
  />
</template>
```

### Seleção

A prop `selectable` exibe uma caixa de seleção no início de cada linha, para selecionar o registro, e outra no cabeçalho, para selecionar todos os registros. A caixa do cabeçalho seleciona apenas os registros da **página atual**, e não os das demais páginas, e fica em um estado intermediário quando parte deles está selecionada. As linhas selecionadas ficam destacadas.

Os registros selecionados podem ser acompanhados, ou alterados, por meio do `v-model:selected`, que recebe os próprios registros.

Enquanto há registros selecionados, a tabela exibe uma barra acima dela. A barra exibe à esquerda a quantidade de registros selecionados, que também é anunciada por leitores de tela, e o botão "Limpar seleção". À direita, ela exibe as ações sobre os registros selecionados, definidas na prop `selectionActions`. O texto de cada ação sobre os selecionados termina com a quantidade de registros selecionados (ex.: "Reenviar 2"), e a função `onClick` recebe os registros selecionados. Sem `variant`, cada ação é `secondary`.

<demo col>
<u-advanced-table
  v-model:selected="selecionados"
  :headers="colunas"
  :items="fila"
  :items-per-page="5"
  :selection-actions="[
    { label: 'Reenviar', onClick: reenviar },
    { label: 'Descartar', color: 'danger', onClick: descartar },
  ]"
  selectable
  data-testid="demo-advanced-table-selection"
/>
<span data-testid="demo-advanced-table-selection-last">Última ação: {{ ultimaAcaoEmLote }}</span>
</demo>

A tabela não apresenta o resultado das ações sobre os selecionados nem limpa a seleção: faça isso na tela, ao terminar a ação. Por exemplo, com um [toast](../composables/use-toast) quando todos os registros foram atendidos, ou com um [diálogo](../composables/use-dialog) que informa quantos foram atendidos e quais não foram, com o motivo de cada um.

```vue
<template>
  <u-advanced-table
    v-model:selected="selecionados"
    :headers="colunas"
    :items="fila"
    :selection-actions="[
      { label: 'Reenviar', onClick: reenviar },
      { label: 'Descartar', color: 'danger', onClick: descartar },
    ]"
    selectable
  />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAdvancedTable } from "@nexdom/uimed-vue/components";
import { useDialog, useToast } from "@nexdom/uimed-vue/composables";

type Registro = (typeof fila)[number];

const { toast } = useToast();
const { dialog } = useDialog();
const selecionados = ref<Registro[]>([]);

async function descartar(registros: Registro[]) {
  const naoAtendidos = await descartarNoServidor(registros);
  selecionados.value = [];

  if (!naoAtendidos.length) {
    toast({ message: `${registros.length} itens descartados.`, color: "positive" });
    return;
  }

  await dialog({
    title: "Descarte parcial",
    message: `${registros.length - naoAtendidos.length} itens descartados. Não descartados: ${naoAtendidos
      .map(({ registro, motivo }) => `${registro.processo} (${motivo})`)
      .join(", ")}.`,
  });
}
</script>
```

## Células personalizadas

Por padrão, cada célula apresenta o valor da propriedade como texto. Para apresentar uma coluna de outra forma, como a situação de cada registro em um chip, utilize o slot `item.<key>` da coluna, que recebe o registro original (`item`), o valor da propriedade (`value`) e a posição do registro na página atual (`index`).

<demo col>
<u-advanced-table :headers="colunas" :items="fila.slice(0, 3)" data-testid="demo-advanced-table-slots">
  <template #item.situacao="{ value }">
    <u-chips :items="[{ text: value }]" :color="coresDaSituacao[value]" />
  </template>
</u-advanced-table>
</demo>

```vue
<template>
  <u-advanced-table :headers="colunas" :items="fila">
    <template #item.situacao="{ value }">
      <u-chips :items="[{ text: value }]" :color="coresDaSituacao[value]" />
    </template>
  </u-advanced-table>
</template>

<script lang="ts" setup>
import { UAdvancedTable, UChips } from "@nexdom/uimed-vue/components";

const coresDaSituacao = { Erro: "danger", Pendente: "caution", Concluído: "positive" } as const;
</script>
```

## Estados

### Sem registros

Sem registros, a tabela exibe "Nenhum registro encontrado." no lugar das linhas.

<demo col>
<u-advanced-table :headers="colunas" :items="[]" data-testid="demo-advanced-table-empty" />
</demo>

```vue
<template>
  <u-advanced-table :headers="colunas" :items="[]" />
</template>
```

### Carregando

A prop `loading` exibe um esqueleto do cabeçalho e das linhas da tabela no lugar da tabela enquanto os dados são carregados.

<demo col>
<u-advanced-table :headers="colunas" :items="fila" loading data-testid="demo-advanced-table-loading" />
</demo>

```vue
<template>
  <u-advanced-table :headers="colunas" :items="fila" loading />
</template>
```

## Dentro de um agrupador de conteúdo

A tabela não exibe ações sobre a listagem como um todo, como "Incluir". Coloque-as na tela, como nas ações de um [agrupador de conteúdo](./section) em volta da tabela, que também pode ser usado dentro de outra tela, como no exemplo abaixo, com "Incluir" e "Mostrar histórico".

<demo col>
<u-section title="Certificações e selos" :actions="[{ label: 'Mostrar histórico', variant: 'secondary', onClick: incluir }, { label: 'Incluir', onClick: incluir }]" data-testid="demo-advanced-table-section">
<u-advanced-table :headers="colunasDasCertificacoes" :items="certificacoes" :item-actions="[{ icon: 'edit', label: 'Alterar', onClick: alterarCertificacao }]" />
</u-section>
</demo>

```vue
<template>
  <u-section
    title="Certificações e selos"
    :actions="[
      { label: 'Mostrar histórico', variant: 'secondary', onClick: mostrarHistorico },
      { label: 'Incluir', onClick: incluir },
    ]"
  >
    <u-advanced-table
      :headers="colunas"
      :items="certificacoes"
      :item-actions="[{ icon: 'edit', label: 'Alterar', onClick: alterar }]"
    />
  </u-section>
</template>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<div style="width: 100%; contain: inline-size;">
<u-advanced-table
  :headers="colunas"
  :items="playgroundActions.empty.value ? [] : fila"
  :items-per-page="Number(playgroundActions.itemsPerPage.value)"
  :item-actions="playgroundActions.itemActions.value ? acoesDosRegistrosDoPlayground : undefined"
  :selectable="playgroundActions.selectable.value"
  :selection-actions="acoesEmLoteDoPlayground"
  :search="playgroundActions.search.value"
  :loading="playgroundActions.loading.value"
  data-testid="advanced-table-preview"
/>
</div>
</playground>

## Ver também

Consulte a referência de [API do UAdvancedTable](../../api/components/advanced-table) para a lista completa de props, eventos e slots.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UAdvancedTable, UChips, USection, UTextField } from "../../../dist/components.js"
  import type { ComponentProps } from "vue-component-type-helpers";

  const fila = [
    { id: 1, processo: "Cadastro de beneficiário", sistema: "Portal", situacao: "Erro", tentativas: 3 },
    { id: 2, processo: "Autorização de exame", sistema: "Prestador", situacao: "Pendente", tentativas: 1 },
    { id: 3, processo: "Envio de fatura", sistema: "Financeiro", situacao: "Concluído", tentativas: 1 },
    { id: 4, processo: "Reajuste de contrato", sistema: "Comercial", situacao: "Erro", tentativas: 5 },
    { id: 5, processo: "Baixa de mensalidade", sistema: "Financeiro", situacao: "Concluído", tentativas: 2 },
    { id: 6, processo: "Cadastro de prestador", sistema: "Credenciamento", situacao: "Pendente", tentativas: 0 },
    { id: 7, processo: "Guia de internação", sistema: "Prestador", situacao: "Erro", tentativas: 4 },
    { id: 8, processo: "Carteirinha digital", sistema: "Portal", situacao: "Concluído", tentativas: 1 },
  ];

  type Registro = (typeof fila)[number];
  type Props = ComponentProps<typeof UAdvancedTable<Registro>>;
  type AcoesDoRegistro = Extract<NonNullable<Props["itemActions"]>, unknown[]>;

  const colunas: Props["headers"] = [
    { key: "processo", title: "Processo" },
    { key: "sistema", title: "Sistema" },
    { key: "situacao", title: "Situação" },
    { key: "tentativas", title: "Tentativas" },
  ];

  const coresDaSituacao: Record<string, "danger" | "caution" | "positive"> = {
    Erro: "danger",
    Pendente: "caution",
    Concluído: "positive",
  };

  const certificacoes = [
    { id: 1, nome: "Acreditação ONA", validade: "12/2027" },
    { id: 2, nome: "Selo de qualidade ANS", validade: "06/2026" },
  ];

  const colunasDasCertificacoes: ComponentProps<
    typeof UAdvancedTable<(typeof certificacoes)[number]>
  >["headers"] = [
    { key: "nome", title: "Certificação" },
    { key: "validade", title: "Validade" },
  ];

  const paginaAtual = ref(1);
  const pesquisa = ref("");
  const selecionados = ref<Registro[]>([]);
  const ultimaAcao = ref("nenhuma");
  const ultimaAcaoEmLote = ref("nenhuma");

  function incluir() {
    ultimaAcao.value = "Incluir";
  }

  function acoesDoRegistro(registro: Registro): AcoesDoRegistro {
    const acoes: AcoesDoRegistro = [{ icon: "delete", label: "Excluir", color: "danger", onClick: excluir }];
    if (registro.situacao === "Erro") {
      acoes.unshift({ icon: "edit", label: "Corrigir", onClick: corrigir });
    }
    return acoes;
  }

  function corrigir(registro: Registro) {
    ultimaAcao.value = `Corrigir ${registro.processo}`;
  }

  function excluir(registro: Registro) {
    ultimaAcao.value = `Excluir ${registro.processo}`;
  }

  function alterarCertificacao() {
    ultimaAcao.value = "Alterar certificação";
  }

  function reenviar(registros: Registro[]) {
    ultimaAcaoEmLote.value = `Reenviar ${registros.map(({ id }) => id).join(", ")}`;
  }

  function descartar(registros: Registro[]) {
    ultimaAcaoEmLote.value = `Descartar ${registros.map(({ id }) => id).join(", ")}`;
    selecionados.value = [];
  }

  const acoesDosRegistrosDoPlayground: Props["itemActions"] = [
    { icon: "edit", label: "Alterar", onClick: () => {} },
    { icon: "delete", label: "Excluir", color: "danger", onClick: () => {} },
  ];
  const acoesEmLoteDoPlayground: Props["selectionActions"] = [
    { label: "Reenviar", onClick: () => {} },
  ];

  const playgroundItemsPerPageOptions = ["3", "5", "10"];

  const playgroundActions = ref({
    itemActions: {
      type: "checkbox",
      value: true,
      label: "Ações dos registros",
      dataTestid: "advanced-table-playground-item-actions"
    },
    selectable: {
      type: "checkbox",
      value: true,
      label: "Seleção",
      dataTestid: "advanced-table-playground-selectable"
    },
    empty: {
      type: "checkbox",
      value: false,
      label: "Sem registros",
      dataTestid: "advanced-table-playground-empty"
    },
    loading: {
      type: "checkbox",
      value: false,
      label: "Carregando",
      dataTestid: "advanced-table-playground-loading"
    },
    search: {
      type: "text",
      label: "Pesquisa",
      value: "",
      dataTestid: "advanced-table-playground-search"
    },
    itemsPerPage: {
      type: "combobox",
      label: "Itens por página",
      value: playgroundItemsPerPageOptions[1],
      dataTestid: "advanced-table-playground-items-per-page",
      items: playgroundItemsPerPageOptions
    },
  });
</script>
