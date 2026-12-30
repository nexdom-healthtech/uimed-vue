# UDiagram

Componente somente de leitura que exibe a hierarquia entre registros, com um cartão para cada item e linhas até os seus superiores.

Precisa do pacote `mermaid` instalado na aplicação.

## Props

| Prop         | Tipo            | Padrão | Descrição                                                                                                                                                                              |
| ------------ | --------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`      | `string`        |        | **Obrigatória.** Descrição do diagrama para leitores de tela, que não aparece na tela. Diga o que ele mostra (por exemplo, `"Estados da Região Sul"`), e não só o tipo (`"Diagrama"`). |
| `items`      | `DiagramItem[]` |        | **Obrigatória.** Itens do diagrama. Com uma lista vazia, só o fundo é exibido.                                                                                                         |
| `dataTestid` | `string`        |        | Id do componente para uso em testes automatizados.                                                                                                                                     |

Não há eventos nem slots.

### DiagramItem

| Propriedade | Tipo       | Padrão  | Descrição                                                                                                                               |
| ----------- | ---------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | `string`   |         | **Obrigatória.** Identifica o item. Deve ser único no diagrama.                                                                         |
| `title`     | `string`   |         | **Obrigatória.** Título do cartão.                                                                                                      |
| `subtitle`  | `string`   |         | Texto abaixo do título.                                                                                                                 |
| `parentIds` | `string[]` |         | `id` dos itens diretamente acima, ligados a este por linhas. Sem eles, o item fica no topo. Um `id` que não está em `items` é ignorado. |
| `selected`  | `boolean`  | `false` | Destaca o cartão com um contorno mais grosso, na cor primária.                                                                          |

## Exemplo

```vue
<template>
  <u-diagram label="Estados da Região Sul" :items />
</template>

<script lang="ts" setup>
import { UDiagram } from "@nexdom/uimed-vue/components";

const items = [
  { id: "sul", title: "Região Sul", subtitle: "Região" },
  {
    id: "pr",
    title: "Paraná",
    subtitle: "Estado",
    parentIds: ["sul"],
    selected: true,
  },
];
</script>
```
