# UStepsItem

Conteúdo de um passo, exibido enquanto o passo de mesmo `value` é o atual no [`USteps`](./steps).
O conteúdo só é montado quando o passo se torna o atual pela primeira vez, e continua montado, escondido, ao trocar de passo.

Deve ser colocado exclusivamente dentro de um [`UStepsContent`](./steps-content).

## Props

| Prop         | Tipo                 | Padrão | Descrição                                                                                                                                                               |
| ------------ | -------------------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `value`      | `string` \| `number` |        | Valor do passo cujo conteúdo este é, o mesmo `value` do item no `USteps`. Sem ele, o conteúdo recebe a sua posição, a partir de `0`. Deve ser único entre os conteúdos. |
| `dataTestid` | `string`             |        | Id do componente para uso em testes automatizados.                                                                                                                      |

## Slots

| Slot      | Descrição                                        |
| --------- | ------------------------------------------------ |
| `default` | Conteúdo exibido enquanto o seu passo é o atual. |

## Exemplo

```vue
<template>
  <u-steps v-model="step" :items />
  <u-steps-content v-model="step">
    <u-steps-item value="dados">Nome, data de nascimento e documentos</u-steps-item>
    <u-steps-item value="endereco">Rua, número, bairro e CEP</u-steps-item>
  </u-steps-content>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { USteps, UStepsContent, UStepsItem } from "@nexdom/uimed-vue/components";

const step = ref<string | number>();
const items = [
  { title: "Dados pessoais", value: "dados" },
  { title: "Endereço", value: "endereco" },
];
</script>
```
