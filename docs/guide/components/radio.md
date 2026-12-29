---
outline: deep
---

# Campos de opções

O componente para campos de opções se chama `Radio`.

Ele exibe todas as opções de uma lista curta, para que o usuário escolha **uma única** delas, como o tipo de pessoa ou a finalidade de um cadastro.

> [!Warning]
> Deve ser utilizado no lugar do `<input>` nativo do tipo `radio`.

Para permitir mais de uma escolha, use as [caixas de seleção](./checkbox). Para listas longas, use o [campo com preenchimento automático](./autocomplete-field).

## Propriedades

### Opções

A prop `items` recebe as opções, cada uma com o texto exibido (`label`) e o valor aplicado ao `v-model` quando ela é selecionada (`value`). A prop `label` do campo é exibida acima das opções e identifica o grupo para os leitores de tela.

<demo col data-testid="demo-basic">
<u-radio v-model="personType" label="Tipo de pessoa" :items="personTypes" data-testid="radio-demo-basic" />
<p>v-model: <span data-testid="radio-demo-basic-value">{{ personType ?? "undefined" }}</span></p>
</demo>

```vue
<template>
  <u-radio v-model="personType" label="Tipo de pessoa" :items="personTypes" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { URadio } from "@nexdom/uimed-vue/components";

const personType = ref<string>();
const personTypes = [
  { label: "Física", value: "F" },
  { label: "Jurídica", value: "J" },
];
</script>
```

O campo inicia sem opção selecionada enquanto o `v-model` for `undefined`. Com o teclado, `Tab` leva o foco ao campo, e as setas selecionam a opção anterior ou a próxima.

### Tipos de valor

O `value` das opções aceita qualquer tipo, como textos, números, booleanos e objetos, e o `v-model` recebe o valor no mesmo tipo.

<demo col data-testid="demo-boolean">
<u-radio v-model="hasInsurance" label="Possui convênio?" :items="booleanItems" data-testid="radio-demo-boolean" />
<p>v-model: <span data-testid="radio-demo-boolean-value">{{ hasInsurance }}</span></p>
</demo>

```vue
<template>
  <u-radio v-model="hasInsurance" label="Possui convênio?" :items="items" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { URadio } from "@nexdom/uimed-vue/components";

const hasInsurance = ref(true);
const items = [
  { label: "Sim", value: true },
  { label: "Não", value: false },
];
</script>
```

### Vertical

Por padrão, as opções são exibidas em linha. Use a prop `vertical` para exibi-las em coluna, o que facilita a leitura de textos mais longos.

<demo>
<u-radio model-value="state" label="Abrangência" :items="coverages" vertical data-testid="radio-demo-vertical" />
</demo>

```vue
<template>
  <u-radio v-model="coverage" label="Abrangência" :items="coverages" vertical />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { URadio } from "@nexdom/uimed-vue/components";

const coverage = ref("state");
const coverages = [
  { label: "Municipal", value: "city" },
  { label: "Estadual", value: "state" },
  { label: "Nacional", value: "country" },
];
</script>
```

### Desabilitado

Use a prop `disabled` para impedir a interação com o campo inteiro, ou a propriedade `disabled` de um item para impedir a seleção apenas daquela opção.

<demo col>
<u-radio model-value="F" label="Campo desabilitado" :items="personTypes" disabled data-testid="radio-demo-disabled" />
<u-radio label="Opção desabilitada" :items="partiallyDisabledItems" data-testid="radio-demo-disabled-item" />
</demo>

```vue
<template>
  <u-radio model-value="F" label="Campo desabilitado" :items="personTypes" disabled />
  <u-radio label="Opção desabilitada" :items="partiallyDisabledItems" />
</template>

<script lang="ts" setup>
import { URadio } from "@nexdom/uimed-vue/components";

const personTypes = [
  { label: "Física", value: "F" },
  { label: "Jurídica", value: "J" },
];
const partiallyDisabledItems = [
  { label: "Física", value: "F" },
  { label: "Jurídica", value: "J", disabled: true },
];
</script>
```

### Validação

Com a prop `required`, o campo impede o envio do [formulário](./form) enquanto nenhuma opção for selecionada, exibindo a mensagem "Campo obrigatório". Os valores `false` e `0` são respostas válidas, enquanto `null`, `undefined` e o texto vazio equivalem a nenhuma opção selecionada.

<demo col data-testid="demo-required">
<u-form @submit="submits++">
<u-radio label="Finalidade" :items="purposes" required data-testid="radio-demo-required" />
<u-button type="submit" data-testid="radio-demo-required-submit">Enviar</u-button>
</u-form>
<p data-testid="radio-demo-required-submits">{{ submits }} envio(s)</p>
</demo>

```vue
<template>
  <u-form @submit="onSubmit">
    <u-radio v-model="purpose" label="Finalidade" :items="purposes" required />
    <u-button type="submit">Enviar</u-button>
  </u-form>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UForm, URadio } from "@nexdom/uimed-vue/components";

const purpose = ref<string>();
const purposes = [
  { label: "Consulta", value: "appointment" },
  { label: "Exame", value: "exam" },
];

function onSubmit() {
  // Envia o formulário
}
</script>
```

## Eventos

### Atualização

O evento `update:modelValue` é emitido sempre que o usuário seleciona outra opção, repassando o valor dela.

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-radio :label="playgroundActions.label.value" :items="personTypes" :vertical="playgroundActions.vertical.value" :required="playgroundActions.required.value" :disabled="playgroundActions.disabled.value" data-testid="radio-preview" />
</playground>

## Ver também

Consulte a referência de [API do URadio](../../api/components/radio) para a lista completa de props e eventos.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UButton, UForm, URadio } from "../../../dist/components.js"

  const personType = ref<string>();
  const personTypes = [
    { label: "Física", value: "F" },
    { label: "Jurídica", value: "J" },
  ];
  const partiallyDisabledItems = [
    { label: "Física", value: "F" },
    { label: "Jurídica", value: "J", disabled: true },
  ];

  const hasInsurance = ref(true);
  const booleanItems = [
    { label: "Sim", value: true },
    { label: "Não", value: false },
  ];

  const coverages = [
    { label: "Municipal", value: "city" },
    { label: "Estadual", value: "state" },
    { label: "Nacional", value: "country" },
  ];

  const submits = ref(0);
  const purposes = [
    { label: "Consulta", value: "appointment" },
    { label: "Exame", value: "exam" },
  ];

  const playgroundActions = ref({
    label: {
      type: "text",
      label: "Label",
      value: "Tipo de pessoa",
      dataTestid: "radio-playground-label"
    },
    vertical: {
      type: "checkbox",
      value: false,
      label: "Vertical",
      dataTestid: "radio-playground-vertical"
    },
    required: {
      type: "checkbox",
      value: false,
      label: "Obrigatório",
      dataTestid: "radio-playground-required"
    },
    disabled: {
      type: "checkbox",
      value: false,
      label: "Desabilitado",
      dataTestid: "radio-playground-disabled"
    },
  });
</script>
