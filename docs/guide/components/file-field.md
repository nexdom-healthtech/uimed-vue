---
outline: deep
---

# Campos de arquivo

O componente para seleção de arquivos se chama `FileField`.

> [!Warning]
> Deve ser utilizado no lugar do `<input type="file">` nativo.

## Uso

O `v-model` guarda o arquivo selecionado, um [`File`](https://developer.mozilla.org/pt-BR/docs/Web/API/File) nativo. O usuário pode clicar no campo, pressionar `Enter` ou `Espaço` com ele em foco, arrastar um arquivo até ele ou colar um arquivo copiado.

O campo exibe o nome e o tamanho do arquivo, com nomes longos abreviados, e um botão para limpar a seleção, que também pode ser acessado pelo teclado com `Tab`. Os leitores de tela anunciam o nome completo.

O componente apenas seleciona o arquivo: o envio fica por conta da aplicação.

<demo>
<u-file-field v-model="file" label="Laudo" data-testid="file-field-demo-basic" />
</demo>

```vue
<template>
  <u-file-field v-model="file" label="Laudo" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UFileField } from "@nexdom/uimed-vue/components";

const file = ref<File>();
</script>
```

## Propriedades

### Variantes

A prop `variant` define a variação de estilo aplicada ao campo. O padrão é `primary`.

<demo>
<u-file-field label="Primary" variant="primary" />
<u-file-field label="Secondary" variant="secondary" />
</demo>

```vue
<template>
  <u-file-field label="Primary" variant="primary" />
  <u-file-field label="Secondary" variant="secondary" />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

### Vários arquivos

A prop `multiple` permite selecionar mais de um arquivo, e o `v-model` passa a guardar uma lista. A quantidade de arquivos e o tamanho total são exibidos abaixo do campo.

Uma nova seleção substitui a anterior, em vez de acrescentar arquivos a ela.

<demo>
<u-file-field v-model="files" label="Anexos" :multiple="true" data-testid="file-field-demo-multiple" />
</demo>

```vue
<template>
  <u-file-field v-model="files" label="Anexos" :multiple="true" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UFileField } from "@nexdom/uimed-vue/components";

const files = ref<File[]>([]);
</script>
```

### Tipos de arquivo

A prop `accept` define os tipos de arquivo aceitos, separados por vírgula: extensões (`.pdf,.xlsx`), tipos MIME (`application/pdf`) ou grupos deles (`image/*`).

O navegador sugere somente esses tipos ao escolher um arquivo, mas ainda é possível selecionar outros, por exemplo ao arrastá-los. Nesse caso, o arquivo recusado continua no campo e no `v-model`, com a mensagem "Tipo de arquivo não permitido" e o nome dele, e impede a submissão do formulário até ser removido ou substituído.

> [!Warning]
> A verificação usa apenas o nome e o tipo informados pelo navegador, sem ler o conteúdo do arquivo. Valide o arquivo também no servidor.

<demo>
<u-file-field label="Documentos" accept=".pdf,image/*" hint="PDF ou imagens" :multiple="true" data-testid="file-field-demo-accept" />
</demo>

```vue
<template>
  <u-file-field label="Documentos" accept=".pdf,image/*" hint="PDF ou imagens" :multiple="true" />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

### Obrigatório

Com a prop `required`, um [formulário](./form) só é submetido com algum arquivo selecionado.

<demo col data-testid="demo-required">
<u-form @submit="submits++">
<u-file-field label="Comprovante" accept=".pdf" required data-testid="file-field-demo-required" />
<u-button type="submit">Enviar</u-button>
</u-form>
<p data-testid="file-field-demo-submits">{{ submits }} envio(s)</p>
</demo>

```vue
<template>
  <u-form @submit="submits++">
    <u-file-field label="Comprovante" accept=".pdf" required />
    <u-button type="submit">Enviar</u-button>
  </u-form>
  <p>{{ submits }} envio(s)</p>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UFileField, UForm } from "@nexdom/uimed-vue/components";

const submits = ref(0);
</script>
```

### Placeholders

A prop `placeholder` aceita um texto com uma instrução, exibido enquanto não há arquivo selecionado. Com `label`, ele aparece somente com o campo em foco.

<demo>
<u-file-field label="Planilha" placeholder="Selecione a planilha de procedimentos" />
</demo>

```vue
<template>
  <u-file-field label="Planilha" placeholder="Selecione a planilha de procedimentos" />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

### Mensagens

A prop `hint` recebe um texto que será apresentado como uma dica enquanto o campo está em foco.

<demo>
<u-file-field label="Exame" hint="Envie o exame mais recente" />
</demo>

```vue
<template>
  <u-file-field label="Exame" hint="Envie o exame mais recente" />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

### Estados

#### Desabilitado

Utilize a prop `disabled` para indicar ao usuário que não há possibilidade de interação com o campo.

<demo>
<u-file-field label="Desabilitado" disabled />
</demo>

```vue
<template>
  <u-file-field label="Desabilitado" disabled />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

#### Somente leitura

Utilize a prop `readonly` para exibir o arquivo sem permitir que ele seja substituído ou removido.

<demo>
<u-file-field :model-value="readonlyFile" label="Somente leitura" readonly data-testid="file-field-demo-readonly" />
</demo>

```vue
<template>
  <u-file-field :model-value="readonlyFile" label="Somente leitura" readonly />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";

const readonlyFile = new File(["Conteúdo"], "resultado-do-exame-de-sangue.pdf");
</script>
```

#### Carregamento

A prop `loading` exibe um indicador de carregamento no campo enquanto ativa, por exemplo durante o envio do arquivo. Nesse estado, o campo mantém o rótulo como nome acessível e fica marcado como ocupado, e leitores de tela ignoram o indicador.

<demo>
<u-file-field label="Carregando" loading />
</demo>

```vue
<template>
  <u-file-field label="Carregando" loading />
</template>

<script lang="ts" setup>
import { UFileField } from "@nexdom/uimed-vue/components";
</script>
```

## Eventos

### Atualização

O evento `update:modelValue` é emitido toda vez que o usuário altera ou limpa a seleção, repassando o arquivo (`undefined` ao limpar) ou, com `multiple`, a lista de arquivos (vazia ao limpar).

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-file-field :label="playgroundActions.label.value" :placeholder="playgroundActions.placeholder.value" :hint="playgroundActions.hint.value" :accept="playgroundActions.accept.value" :variant="playgroundActions.variant.value" :multiple="playgroundActions.multiple.value" :required="playgroundActions.required.value" :disabled="playgroundActions.disabled.value" :readonly="playgroundActions.readonly.value" :loading="playgroundActions.loading.value" data-testid="file-field-preview" />
</playground>

## Ver também

Consulte a referência de [API do UFileField](../../api/components/file-field) para a lista completa de props e eventos.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UButton, UFileField, UForm } from "../../../dist/components.js"
  import type { ComponentProps } from "vue-component-type-helpers";

  type Props = ComponentProps<typeof UFileField>;
  const playgroundVariantOptions: Array<Props["variant"]> = ["primary", "secondary"];

  const file = ref<File>();
  const files = ref<File[]>([]);
  const submits = ref(0);
  const readonlyFile = new File(["Conteúdo"], "resultado-do-exame-de-sangue.pdf");

  const playgroundActions = ref({
    label: {
      type: "text",
      label: "Label",
      value: "Label",
      dataTestid: "file-field-playground-label",
    },
    placeholder: {
      type: "text",
      label: "Placeholder",
      value: "Placeholder",
      dataTestid: "file-field-playground-placeholder",
    },
    hint: {
      type: "text",
      label: "Mensagem",
      value: "Hint",
      dataTestid: "file-field-playground-hint",
    },
    accept: {
      type: "text",
      label: "Tipos aceitos",
      value: "",
      dataTestid: "file-field-playground-accept",
    },
    variant: {
      type: "combobox",
      label: "Variante",
      value: playgroundVariantOptions[0],
      dataTestid: "file-field-playground-variant",
      items: playgroundVariantOptions,
    },
    multiple: {
      type: "checkbox",
      value: false,
      label: "Vários arquivos",
      dataTestid: "file-field-playground-multiple",
    },
    required: {
      type: "checkbox",
      value: false,
      label: "Obrigatório",
      dataTestid: "file-field-playground-required",
    },
    disabled: {
      type: "checkbox",
      value: false,
      label: "Desabilitado",
      dataTestid: "file-field-playground-disabled",
    },
    readonly: {
      type: "checkbox",
      value: false,
      label: "Somente leitura",
      dataTestid: "file-field-playground-readonly",
    },
    loading: {
      type: "checkbox",
      value: false,
      label: "Carregando",
      dataTestid: "file-field-playground-loading",
    },
  });
</script>
