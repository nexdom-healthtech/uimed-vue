# UAlert

Componente para mensagens que ficam na tela, junto ao conteúdo a que se referem, até que a situação seja resolvida.
Para um retorno temporário do resultado de uma ação, use o [`useToast`](../composables/use-toast).

## Props

| Prop         | Tipo                                                   | Padrão          | Descrição                                                                                                                                                                                |
| ------------ | ------------------------------------------------------ | --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `message`    | `string`                                               |                 | **Obrigatória.** Texto do alerta, que quebra em várias linhas quando necessário. HTML não é interpretado.                                                                                |
| `color`      | `"positive" \| "informative" \| "caution" \| "danger"` | `"informative"` | Cor do alerta e ícone que a acompanha. `danger` é anunciado imediatamente por leitores de tela, como um alerta; as outras cores são anunciadas quando o leitor termina o que está lendo. |
| `dataTestid` | `string`                                               |                 | Id do componente para uso em testes automatizados.                                                                                                                                       |

Não há eventos nem slots. O alerta não tem botão de fechar: exiba-o com `v-if` enquanto a condição existir.

## Exemplo

```vue
<template>
  <u-alert
    v-if="hasConflict"
    message="2 cidades marcadas já estão na área de ação desta Unimed. Retire-as para incluir."
    color="danger"
  />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAlert } from "@nexdom/uimed-vue/components";

const hasConflict = ref(true);
</script>
```
