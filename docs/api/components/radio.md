# URadio

Componente para campos em que o usuário escolhe uma única opção, com todas as opções visíveis.

## Props

| Prop         | Tipo                           | Padrão  | Descrição                                                                                               |
| ------------ | ------------------------------ | ------- | ------------------------------------------------------------------------------------------------------- |
| `modelValue` | `T`                            |         | Valor da opção selecionada. É `undefined` enquanto nenhuma opção for selecionada.                       |
| `label`      | `string`                       |         | **Obrigatória.** Título dado ao campo, exibido acima das opções. É o nome acessível do grupo de opções. |
| `items`      | [`RadioItem<T>[]`](#radioitem) |         | **Obrigatória.** Opções do campo, na ordem em que são exibidas.                                         |
| `vertical`   | `boolean`                      | `false` | Exibe as opções em coluna, em vez de em linha.                                                          |
| `required`   | `boolean`                      | `false` | Torna o campo obrigatório para a submissão do formulário.                                               |
| `disabled`   | `boolean`                      | `false` | Remove a possibilidade de interação com todas as opções.                                                |
| `dataTestid` | `string`                       |         | Aplica atributo `data-testid` para testes sobre o componente.                                           |

### RadioItem

| Propriedade | Tipo      | Padrão  | Descrição                                                                                                     |
| ----------- | --------- | ------- | ------------------------------------------------------------------------------------------------------------- |
| `label`     | `string`  |         | **Obrigatória.** Texto exibido ao lado da opção.                                                              |
| `value`     | `T`       |         | **Obrigatória.** Valor aplicado ao `modelValue` quando a opção é selecionada. Deve ser único entre as opções. |
| `disabled`  | `boolean` | `false` | Remove a possibilidade de selecionar a opção.                                                                 |

O `value` aceita qualquer tipo, como textos, números, booleanos e objetos. Com a prop `required`, os valores `false` e `0` são respostas válidas, enquanto `null`, `undefined` e o texto vazio equivalem a nenhuma opção selecionada, e o campo exibe a mensagem "Campo obrigatório".

## Eventos

| Evento              | Retorno | Descrição                                                      |
| ------------------- | ------- | -------------------------------------------------------------- |
| `update:modelValue` | `T`     | Retorna o valor da opção sempre que o usuário seleciona outra. |

## Exemplo

```vue
<template>
  <u-radio v-model="personType" label="Tipo de pessoa" :items="personTypes" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { URadio } from "@nexdom/uimed-vue/components";

const personType = ref("F");
const personTypes = [
  { label: "Física", value: "F" },
  { label: "Jurídica", value: "J" },
];
</script>
```
