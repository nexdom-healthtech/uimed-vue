# UAdvancedTable

Componente de tabela de dados, com um registro por linha e uma propriedade por coluna, ordenação pelas colunas, paginação, pesquisa, ações sobre cada registro, e seleção de vários registros, com uma barra acima da tabela que exibe a quantidade de registros selecionados e as ações sobre eles.

## Props

| Prop               | Tipo                                                         | Padrão  | Descrição                                                                                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------ | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `headers`          | [`header[]`](#header)                                        |         | Colunas da tabela, na ordem em que são exibidas. Clicar no cabeçalho de uma coluna ordena os registros por ela.                                                                                                                   |
| `items`            | `T[]`                                                        | `[]`    | Registros a serem listados, um por linha.                                                                                                                                                                                         |
| `itemsPerPage`     | `number`                                                     | `10`    | Quantidade máxima de registros por página. Os controles de paginação só são exibidos quando há mais de uma página.                                                                                                                |
| `page`             | `number`                                                     | `1`     | Página atual. Utilize com `v-model:page`.                                                                                                                                                                                         |
| `sortBy`           | [`sortItem[]`](#sortitem)                                    | `[]`    | Ordenação inicial dos registros, por uma ou mais colunas. Os cliques nos cabeçalhos a alteram depois.                                                                                                                             |
| `search`           | `string`                                                     |         | Texto pesquisado, informado pela tela. Apenas os registros com alguma propriedade que contém o texto, sem diferenciar maiúsculas e minúsculas, são exibidos. Volta para a primeira página a cada nova pesquisa.                   |
| `itemActions`      | [`itemAction[]`](#itemaction) \| `(item: T) => itemAction[]` |         | Ações sobre cada registro, exibidas como botões de ícone sem preenchimento, com dica, na coluna "Ações", no fim de cada linha. Informe uma função para exibir ações diferentes em cada registro. Sem ela, a coluna não é exibida. |
| `selectable`       | `boolean`                                                    | `false` | Exibe uma caixa de seleção em cada linha e outra no cabeçalho, que seleciona os registros da página atual, e, enquanto há registros selecionados, uma barra acima da tabela com a quantidade deles.                               |
| `selected`         | `T[]`                                                        | `[]`    | Registros selecionados. Utilize com `v-model:selected`.                                                                                                                                                                           |
| `selectionActions` | [`selectionAction[]`](#selectionaction)                      |         | Ações sobre os registros selecionados, exibidas à direita da barra acima da tabela enquanto há registros selecionados. O texto de cada uma termina com a quantidade de registros selecionados.                                    |
| `loading`          | `boolean`                                                    | `false` | Exibe um esqueleto do cabeçalho e das linhas no lugar da tabela enquanto os dados são carregados.                                                                                                                                 |
| `dataTestid`       | `string`                                                     |         | Id do componente para uso em testes automatizados.                                                                                                                                                                                |

### header

| Propriedade | Tipo     | Descrição                                                   |
| ----------- | -------- | ----------------------------------------------------------- |
| `key`       | `string` | Propriedade do registro apresentada e ordenada pela coluna. |
| `title`     | `string` | Texto do cabeçalho da coluna.                               |

### sortItem

| Propriedade | Tipo              | Descrição                                                            |
| ----------- | ----------------- | -------------------------------------------------------------------- |
| `key`       | `string`          | Propriedade do registro cujos valores ordenam os registros.          |
| `order`     | `"asc" \| "desc"` | Direção da ordenação: `"asc"` (crescente) ou `"desc"` (decrescente). |

### itemAction

| Propriedade | Tipo                                                                                             | Padrão      | Descrição                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------ | ----------- | ---------------------------------------------------------------------------------------- |
| `icon`      | `string`                                                                                         |             | Ícone do botão. Um dos [ícones disponíveis](../../guide/icons).                          |
| `label`     | `string`                                                                                         |             | Texto da dica do botão, lido por leitores de tela como o nome do botão. Descreva a ação. |
| `color`     | `"primary" \| "secondary" \| "tertiary" \| "positive" \| "informative" \| "caution" \| "danger"` | `"primary"` | Cor do botão.                                                                            |
| `onClick`   | `(item: T) => void`                                                                              |             | Função chamada com o registro da linha ao clicar no botão.                               |

### selectionAction

Aceita as mesmas opções das [ações do agrupador de conteúdo](./sections/section#action), mas a função `onClick` recebe os registros selecionados.

| Propriedade | Tipo                   | Descrição                                                                                                                                                       |
| ----------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`     | `string`               | Texto do botão, seguido da quantidade de registros selecionados.                                                                                                |
| `onClick`   | `(items: T[]) => void` | Função chamada com os registros selecionados ao clicar no botão. A tabela não apresenta o resultado nem limpa a seleção: faça isso na tela, ao terminar a ação. |

## Eventos

| Evento            | Retorno  | Descrição                                                                                                 |
| ----------------- | -------- | --------------------------------------------------------------------------------------------------------- |
| `update:page`     | `number` | Retorna a nova página sempre que ela é alterada. Volta para a primeira página a cada pesquisa.            |
| `update:selected` | `T[]`    | Retorna os registros selecionados sempre que a seleção é alterada, inclusive pelo botão "Limpar seleção". |

## Slots

| Slot         | Props                                       | Descrição                                                                                                                                                                         |
| ------------ | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `item.<key>` | `{ item: T, value: T[key], index: number }` | Apresenta as células da coluna `key`. Recebe o registro original, o valor da propriedade e a posição do registro na página atual. Sem ele, a célula apresenta o valor como texto. |

## Exemplo

```vue
<template>
  <u-advanced-table
    v-model:selected="selecionados"
    :headers="[
      { key: 'processo', title: 'Processo' },
      { key: 'situacao', title: 'Situação' },
    ]"
    :items="fila"
    :sort-by="[{ key: 'processo', order: 'asc' }]"
    :search="pesquisa"
    :item-actions="[{ icon: 'edit', label: 'Alterar', onClick: alterar }]"
    :selection-actions="[{ label: 'Reenviar', onClick: reenviar }]"
    selectable
  />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAdvancedTable } from "@nexdom/uimed-vue/components";

type Registro = { id: number; processo: string; situacao: string };

const pesquisa = ref("");
const selecionados = ref<Registro[]>([]);
const fila: Registro[] = [
  { id: 1, processo: "Cadastro de beneficiário", situacao: "Erro" },
  { id: 2, processo: "Autorização de exame", situacao: "Pendente" },
];

function alterar(registro: Registro) {
  // ...
}

function reenviar(registros: Registro[]) {
  // ...
}
</script>
```
