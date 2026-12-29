# UFileField

Componente para seleção de arquivos, como anexos, documentos e planilhas.

## Props

| Prop          | Tipo                       | Padrão      | Descrição                                                                                                                                                                      |
| ------------- | -------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `modelValue`  | `File \| File[]`           |             | Arquivo selecionado ou, com `multiple`, a lista de arquivos. Sem seleção, é `undefined` ou, com `multiple`, uma lista vazia.                                                   |
| `variant`     | `"primary" \| "secondary"` | `"primary"` | Aplica uma variação de estilo distinta ao campo.                                                                                                                               |
| `multiple`    | `boolean`                  | `false`     | Permite selecionar mais de um arquivo e exibe a quantidade e o tamanho total abaixo do campo. Uma nova seleção substitui a anterior.                                           |
| `accept`      | `string`                   |             | Tipos de arquivo aceitos, separados por vírgula: extensões (`.pdf,.xlsx`), tipos MIME (`application/pdf`) ou grupos deles (`image/*`). Sem a prop, todos os tipos são aceitos. |
| `label`       | `string`                   |             | Título dado ao campo.                                                                                                                                                          |
| `placeholder` | `string`                   |             | Instrução exibida enquanto não há arquivo selecionado. Com `label`, aparece somente com o campo em foco.                                                                       |
| `hint`        | `string`                   |             | Dica, instrução ou mensagem relacionada ao campo, exibida enquanto ele está em foco.                                                                                           |
| `required`    | `boolean`                  | `false`     | Torna o campo obrigatório para a submissão do formulário.                                                                                                                      |
| `disabled`    | `boolean`                  | `false`     | Remove a possibilidade de interação com o campo.                                                                                                                               |
| `readonly`    | `boolean`                  | `false`     | Impede selecionar outros arquivos ou limpar o campo.                                                                                                                           |
| `loading`     | `boolean`                  | `false`     | Exibe um indicador de carregamento. O campo mantém o rótulo como nome acessível e fica marcado como ocupado, e leitores de tela ignoram o indicador.                           |
| `dataTestid`  | `string`                   |             | Aplica atributo `data-testid` para testes sobre o componente.                                                                                                                  |

O campo exibe cada arquivo com o seu tamanho e, com algum arquivo selecionado, um botão para limpar a seleção.

Um arquivo de um tipo que a prop `accept` não permite continua selecionado e presente no `modelValue`, com a mensagem "Tipo de arquivo não permitido" seguida do nome dele. Com a prop `required`, o campo sem arquivos exibe a mensagem "Campo obrigatório". As duas mensagens impedem a submissão do formulário.

## Eventos

| Event               | Retorno                       | Descrição                                                                                                 |
| ------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------- |
| `update:modelValue` | `File \| File[] \| undefined` | Retorna o arquivo ou, com `multiple`, a lista de arquivos sempre que o usuário altera ou limpa a seleção. |

## Exemplo

```vue
<template>
  <u-form @submit="send">
    <u-file-field v-model="report" label="Laudo" accept=".pdf" required />
    <u-file-field v-model="attachments" label="Anexos" :multiple="true" />
    <u-button type="submit">Enviar</u-button>
  </u-form>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UFileField, UForm } from "@nexdom/uimed-vue/components";

const report = ref<File>();
const attachments = ref<File[]>([]);

function send() {
  // Envia os arquivos
}
</script>
```
