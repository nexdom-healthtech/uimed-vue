# UStepsContent

Componente que exibe o conteúdo ([`UStepsItem`](./steps-item)) do passo atual em um [`USteps`](./steps).
Compartilha o mesmo `v-model` com o `USteps`, e deve vir logo depois dele.

## Props

| Prop         | Tipo                 | Padrão | Descrição                                                                   |
| ------------ | -------------------- | ------ | --------------------------------------------------------------------------- |
| `modelValue` | `string` \| `number` |        | `value` (ou posição) do `UStepsItem` exibido. Deve ser o mesmo do `USteps`. |
| `dataTestid` | `string`             |        | Id do componente para uso em testes automatizados.                          |

## Eventos

| Evento              | Retorno              | Descrição                                                                           |
| ------------------- | -------------------- | ----------------------------------------------------------------------------------- |
| `update:modelValue` | `string` \| `number` | Existe apenas para o `v-model`: o passo atual muda pelo `USteps` ou pela aplicação. |

## Slots

| Slot      | Descrição                                                      |
| --------- | -------------------------------------------------------------- |
| `default` | Conteúdos dos passos, cada um um [`UStepsItem`](./steps-item). |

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
