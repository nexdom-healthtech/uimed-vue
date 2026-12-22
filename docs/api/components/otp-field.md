# UOtpField

Componente para campos de códigos curtos de uso único (OTP), como o código de verificação em duas etapas, com uma caixa para cada caractere.

## Props

| Prop         | Tipo                 | Padrão     | Descrição                                                                                                                                                                                         |
| ------------ | -------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `string`             | `""`       | O código digitado (por exemplo, `123456`).                                                                                                                                                        |
| `length`     | `number`             | `6`        | Quantidade de caracteres do código, uma caixa para cada um.                                                                                                                                       |
| `type`       | `"number" \| "text"` | `"number"` | Caracteres aceitos: `number` aceita somente dígitos (0–9) e exibe o teclado numérico em dispositivos móveis, e `text` aceita letras de A a Z, sem acento, em maiúsculas ou minúsculas, e dígitos. |
| `label`      | `string`             |            | Título dado ao campo, exibido acima das caixas. É o nome acessível do campo, que, sem ele, é lido como "Insira o código de verificação".                                                          |
| `hint`       | `string`             |            | Dica, instrução ou mensagem relacionada ao campo, exibida enquanto ele está em foco.                                                                                                              |
| `required`   | `boolean`            | `false`    | Torna o campo obrigatório para a submissão do formulário.                                                                                                                                         |
| `disabled`   | `boolean`            | `false`    | Remove a possibilidade de interação com o campo.                                                                                                                                                  |
| `loading`    | `boolean`            | `false`    | Exibe um indicador de carregamento abaixo das caixas, sem impedir a edição. O campo mantém o rótulo como nome acessível e fica marcado como ocupado, e leitores de tela ignoram o indicador.      |
| `dataTestid` | `string`             |            | Aplica atributo `data-testid` para testes sobre o componente.                                                                                                                                     |

Os caracteres que a prop `type` não aceita, digitados ou colados, são descartados, e o excesso de um código colado é cortado no final. O campo tem `autocomplete="one-time-code"`, que permite ao navegador e ao sistema operacional sugerir o código recebido, quando oferecem esse recurso.

Enquanto o código não estiver completo, o campo exibe a mensagem "Valor incompleto", e um `modelValue` com caracteres que a prop `type` não aceita ou com mais caracteres do que a prop `length` exibe a mensagem "Valor inválido". Com a prop `required`, o campo vazio exibe a mensagem "Campo obrigatório".

## Eventos

| Event               | Retorno  | Descrição                                                                                                                                                                                        |
| ------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `update:modelValue` | `string` | Retorna o código sempre que o usuário o altera.                                                                                                                                                  |
| `complete`          | `string` | Retorna o código sempre que o usuário o altera e todas as caixas ficam preenchidas, ao digitar, colar ou com o preenchimento automático. Não é emitido quando a aplicação altera o `modelValue`. |

## Exemplo

```vue
<template>
  <u-form @submit="verify">
    <u-otp-field v-model="code" label="Código de verificação" required @complete="verify" />
    <u-button type="submit">Verificar</u-button>
  </u-form>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UForm, UOtpField } from "@nexdom/uimed-vue/components";

const code = ref("");

function verify() {
  // Envia o código para verificação
}
</script>
```
