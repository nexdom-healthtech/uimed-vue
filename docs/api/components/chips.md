# UChips

Componente que exibe um conjunto de chips, pequenos pedaços de informação como filtros aplicados, status ou itens selecionados. Os chips são exibidos como uma lista e quebram linha quando não cabem na largura disponível. Eles não são clicáveis nem recebem o foco: só os seus botões de remover, quando existem, recebem.

## Props

| Prop         | Tipo                                                                                             | Padrão      | Descrição                                                                                                                                                                                                                                                                                                                                                           |
| ------------ | ------------------------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `items`      | [`item[]`](#item)                                                                                |             | Chips exibidos, em ordem.                                                                                                                                                                                                                                                                                                                                           |
| `variant`    | `"primary" \| "secondary"`                                                                       | `"primary"` | Aplica uma variação de estilo a todos os chips: `primary`, preenchido com a cor, ou `secondary`, com contorno e texto na cor.                                                                                                                                                                                                                                       |
| `color`      | `"primary" \| "secondary" \| "tertiary" \| "positive" \| "informative" \| "caution" \| "danger"` | `"primary"` | Aplica uma cor a todos os chips. A cor nunca deve ser a única forma de transmitir uma informação: chips nas cores `caution` e `danger` devem vir acompanhados de uma mensagem que explique o aviso ou o erro.                                                                                                                                                       |
| `closable`   | `boolean`                                                                                        | `false`     | Exibe um botão de remover em cada chip, chamado "Remover" seguido do texto do chip. Os chips não somem sozinhos: o evento `close` é emitido, e a aplicação remove o item de `items`. Depois disso, o foco vai para o botão de remover do próximo chip, ou do último, quando o chip removido era o último. Quando não resta nenhum chip, o foco volta para a página. |
| `dataTestid` | `string`                                                                                         |             | Id do componente para uso em testes automatizados.                                                                                                                                                                                                                                                                                                                  |

### item

| Propriedade | Tipo     | Padrão | Descrição                                                                                 |
| ----------- | -------- | ------ | ----------------------------------------------------------------------------------------- |
| `text`      | `string` |        | Texto exibido no chip, também usado no nome do seu botão de remover (`"Remover {text}"`). |

## Eventos

| Evento  | Retorno                       | Descrição                                                                                                                                                                   |
| ------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `close` | `item: item`, `index: number` | Disparado ao clicar no botão de remover de um chip, com o seu item e a sua posição em `items`, a partir de `0`. O chip só some quando a aplicação remove o item de `items`. |

## Slots

O `UChips` não tem slots.

## Exemplo

```vue
<template>
  <u-chips :items="filters" variant="secondary" closable @close="onRemoveFilter" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UChips } from "@nexdom/uimed-vue/components";

const filters = ref([{ text: "Ativos" }, { text: "Cardiologia" }]);

function onRemoveFilter(_filter: { text: string }, index: number) {
  filters.value.splice(index, 1);
}
</script>
```
