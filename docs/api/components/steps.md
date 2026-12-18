# USteps

Componente que exibe a linha de passos de um fluxo em etapas, com o passo atual, os concluídos e os que faltam, e seleciona qual conteúdo do [`UStepsContent`](./steps-content) é exibido.
O `USteps` e o `UStepsContent` compartilham o mesmo `v-model`, e o `UStepsContent` deve vir logo depois do `USteps`.
Quando o `v-model` está vazio, o primeiro passo é o atual.

## Props

| Prop         | Tipo                 | Padrão  | Descrição                                                                                                                      |
| ------------ | -------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `items`      | [`item[]`](#item)    |         | Passos exibidos, em ordem.                                                                                                     |
| `modelValue` | `string` \| `number` |         | `value` do passo atual (ou a sua posição, a partir de `0`, quando ele não tem `value`). Deve ser o mesmo do `UStepsContent`.   |
| `navigable`  | `boolean`            | `false` | Permite clicar em um passo concluído para torná-lo o passo atual. Os passos que não foram concluídos nunca podem ser clicados. |
| `dataTestid` | `string`             |         | Id do componente para uso em testes automatizados.                                                                             |

### item

| Propriedade | Tipo                        | Padrão  | Descrição                                                                                                                                                            |
| ----------- | --------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`     | `string`                    |         | Nome do passo.                                                                                                                                                       |
| `icon`      | [`Icon`](../../guide/icons) |         | Ícone do passo, um dos nomes listados em [Ícones](../../guide/icons). Sem ele, o passo exibe o seu número, a partir de `1`.                                          |
| `value`     | `string` \| `number`        |         | Valor do passo, que o liga ao [`UStepsItem`](./steps-item) de mesmo `value`. Sem ele, o passo recebe a sua posição, a partir de `0`. Deve ser único entre os passos. |
| `complete`  | `boolean`                   | `false` | Marca o passo como concluído, exibindo uma marca de verificação no lugar do seu ícone ou número. Com `navigable`, o passo pode ser clicado.                          |

## Eventos

| Evento              | Retorno              | Descrição                                                                                                                                             |
| ------------------- | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `update:modelValue` | `string` \| `number` | Retorna o `value` (ou a posição) do passo atual: o do primeiro passo, quando o `v-model` está vazio, e o do passo concluído clicado, com `navigable`. |

## Exemplo

```vue
<template>
  <u-steps v-model="step" :items navigable />
  <u-steps-content v-model="step">
    <u-steps-item value="dados">Nome, data de nascimento e documentos</u-steps-item>
    <u-steps-item value="endereco">Rua, número, bairro e CEP</u-steps-item>
  </u-steps-content>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { USteps, UStepsContent, UStepsItem } from "@nexdom/uimed-vue/components";

const step = ref<string | number>("endereco");
const items = [
  { title: "Dados pessoais", value: "dados", icon: "account", complete: true },
  { title: "Endereço", value: "endereco", icon: "home" },
] as const;
</script>
```
