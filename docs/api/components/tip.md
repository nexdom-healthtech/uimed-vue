# UTip

Componente para exibir um texto curto junto a um elemento, enquanto o ponteiro do mouse está sobre ele ou enquanto ele tem o foco do teclado.
Os leitores de tela anunciam o texto como a descrição do elemento.

## Props

| Prop          | Tipo     | Padrão | Descrição                                                                                                           |
| ------------- | -------- | ------ | ------------------------------------------------------------------------------------------------------------------- |
| `description` | `string` |        | **Obrigatória.** Texto da dica, anunciado pelos leitores de tela como a descrição do elemento, depois do nome dele. |
| `dataTestid`  | `string` |        | Aplica atributo `data-testid` para testes sobre o componente.                                                       |

## Slots

| Slot      | Descrição                                                                                                                       |
| --------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `default` | Elemento descrito pela dica. A dica se liga ao primeiro elemento que pode receber o foco dentro dele, como um botão ou um link. |

Não há eventos.

## Exemplo

```vue
<template>
  <u-tip description="Preferências do sistema e da sua conta">
    <u-icon-button icon="cog" label="Configurações" />
  </u-tip>
</template>

<script lang="ts" setup>
import { UIconButton, UTip } from "@nexdom/uimed-vue/components";
</script>
```
