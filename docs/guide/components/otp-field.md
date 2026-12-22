---
outline: deep
---

# Campos de código

O componente para campos de código se chama `OtpField`.

Ele recebe códigos curtos de uso único (OTP), como o código de verificação em duas etapas enviado por e-mail ou SMS, com uma caixa para cada caractere. O `v-model` recebe o código digitado, como uma `string` (por exemplo, `123456`).

> [!Warning]
> Deve ser utilizado no lugar do `UMaskField` e do `UTextField` sempre que o usuário precisar digitar um código de uso único.

## Propriedades

### Código numérico

Por padrão, o campo tem 6 caixas e aceita somente dígitos. Ao digitar, o foco avança para a próxima caixa, e `Backspace` apaga o caractere anterior. As setas do teclado movem o foco entre as caixas preenchidas, e clicar em uma caixa preenchida a seleciona, para que o próximo caractere digitado a substitua.

<demo col data-testid="demo-basic">
<u-otp-field v-model="basicValue" label="Código de verificação" hint="Enviamos o código para o seu e-mail" data-testid="otp-field-demo-basic" />
<p>v-model: <span data-testid="otp-field-demo-basic-value">"{{ basicValue }}"</span></p>
</demo>

```vue
<template>
  <u-otp-field
    v-model="code"
    label="Código de verificação"
    hint="Enviamos o código para o seu e-mail"
  />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UOtpField } from "@nexdom/uimed-vue/components";

const code = ref("");
</script>
```

### Comportamento ao digitar e colar

- Com `type="number"` (o padrão), somente dígitos são aceitos, e os demais caracteres são descartados, sem atualizar o `v-model`. Em dispositivos móveis, o teclado numérico é exibido.
- Ao colar um código no campo vazio, seus caracteres são distribuídos pelas caixas: os caracteres que o campo não aceita (como espaços e hífens de `123-456`) são descartados, e o excesso é cortado no final.
- Com o código completo, digitar substitui o caractere da caixa selecionada: o código nunca passa da quantidade de caixas.
- `Ctrl+Backspace` (`⌘+Backspace` no macOS) apaga o caractere da caixa selecionada e todos os anteriores.
- O campo tem `autocomplete="one-time-code"`, que permite ao navegador e ao sistema operacional sugerir o código recebido por SMS ou e-mail, quando oferecem esse recurso.

### Tamanho e caracteres aceitos

A prop `length` define a quantidade de caracteres do código, uma caixa para cada um. O padrão é `6`.

A prop `type` define os caracteres aceitos: `number` (o padrão) aceita somente dígitos (0–9), e `text` aceita letras de A a Z, sem acento, em maiúsculas ou minúsculas, e dígitos. As letras são mantidas como foram digitadas, sem conversão para maiúsculas.

<demo col data-testid="demo-type">
<u-otp-field v-model="textValue" label="Código de recuperação" type="text" :length="8" data-testid="otp-field-demo-text" />
<p>v-model: <span data-testid="otp-field-demo-text-value">"{{ textValue }}"</span></p>
<u-otp-field v-model="shortValue" label="PIN" :length="4" data-testid="otp-field-demo-short" />
<p>v-model: <span data-testid="otp-field-demo-short-value">"{{ shortValue }}"</span></p>
</demo>

```vue
<template>
  <u-otp-field v-model="recoveryCode" label="Código de recuperação" type="text" :length="8" />
  <u-otp-field v-model="pin" label="PIN" :length="4" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UOtpField } from "@nexdom/uimed-vue/components";

const recoveryCode = ref("");
const pin = ref("");
</script>
```

### Labels e mensagens

A prop `label` é exibida acima das caixas e é o nome acessível do campo, lido pelos leitores de tela. Sem ela, o campo é lido como "Insira o código de verificação". A prop `hint` exibe uma mensagem abaixo das caixas enquanto o campo está em foco, e é substituída pelas mensagens de erro.

### Validação

Com a prop `required`, o campo impede o envio do [formulário](./form) enquanto estiver vazio, exibindo a mensagem "Campo obrigatório". Enquanto houver um código sem que todas as caixas estejam preenchidas, o campo exibe a mensagem "Valor incompleto".

<demo col data-testid="demo-required">
<u-form @submit="requiredSubmits++">
<u-otp-field label="Código de verificação" required data-testid="otp-field-demo-required" />
<u-button type="submit" data-testid="otp-field-demo-required-submit">Verificar</u-button>
</u-form>
<p data-testid="otp-field-demo-required-submits">{{ requiredSubmits }} envio(s)</p>
</demo>

```vue
<template>
  <u-form @submit="verify">
    <u-otp-field v-model="code" label="Código de verificação" required />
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

### Valor inicial

Um `v-model` com caracteres que a prop `type` não aceita (como letras com `type="number"`) ou com mais caracteres do que a prop `length` falha na validação com a mensagem "Valor inválido", exibida assim que o campo é validado (ao sair dele ou ao enviar o [formulário](./form)). O campo não altera o `v-model` nesses casos: ajuste ou limpe o valor na aplicação.

<demo col data-testid="demo-initial-value">
<u-otp-field v-model="invalidValue" label="Código com letras" data-testid="otp-field-demo-invalid" />
<p>v-model: <span data-testid="otp-field-demo-invalid-value">"{{ invalidValue }}"</span></p>
</demo>

```vue
<template>
  <u-otp-field v-model="code" label="Código com letras" />
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UOtpField } from "@nexdom/uimed-vue/components";

const code = ref("12ab56");
</script>
```

### Estados

#### Desabilitado

Utilize a prop `disabled` para indicar ao usuário que não há possibilidade de interação com o campo.

<demo>
<u-otp-field model-value="123456" label="Desabilitado" disabled data-testid="otp-field-demo-disabled" />
</demo>

```vue
<template>
  <u-otp-field model-value="123456" label="Desabilitado" disabled />
</template>

<script lang="ts" setup>
import { UOtpField } from "@nexdom/uimed-vue/components";
</script>
```

#### Carregamento

A prop `loading` exibe um indicador de carregamento abaixo das caixas, por exemplo enquanto o código é verificado, sem impedir a edição. Nesse estado, o campo mantém o rótulo como nome acessível e fica marcado como ocupado, e leitores de tela ignoram o indicador.

<demo>
<u-otp-field label="Carregando" loading data-testid="otp-field-demo-loading" />
</demo>

```vue
<template>
  <u-otp-field label="Carregando" loading />
</template>

<script lang="ts" setup>
import { UOtpField } from "@nexdom/uimed-vue/components";
</script>
```

## Eventos

### Atualização

O evento `update:modelValue` é emitido toda vez que o usuário altera o código, repassando o valor como uma `string`. Caracteres descartados não emitem o evento.

### Código completo

O evento `complete` é emitido com o código sempre que o usuário o altera e todas as caixas ficam preenchidas, ao digitar, colar ou com o preenchimento automático: ao digitar o último caractere ou ao substituir um caractere de um código completo, por exemplo. Ele não é emitido quando a aplicação altera o `v-model`, para que a verificação não seja enviada de novo sem uma ação do usuário.

<demo col data-testid="demo-complete-event">
<u-otp-field v-model="completeValue" label="Código de verificação" data-testid="otp-field-demo-complete" @complete="onComplete" />
<p data-testid="otp-field-demo-complete-count">{{ completeCount }} código(s) completo(s): "{{ lastCompleted }}"</p>
<u-button data-testid="otp-field-demo-complete-fill" @click="completeValue = '654321'">Preencher pela aplicação</u-button>
</demo>

```vue
<template>
  <u-otp-field v-model="code" label="Código de verificação" @complete="onComplete" />
  <p>{{ count }} código(s) completo(s): "{{ lastCompleted }}"</p>
  <u-button @click="code = '654321'">Preencher pela aplicação</u-button>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UOtpField } from "@nexdom/uimed-vue/components";

const code = ref("");
const count = ref(0);
const lastCompleted = ref("");

function onComplete(value: string) {
  count.value++;
  lastCompleted.value = value;
}
</script>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-otp-field :label="playgroundActions.label.value" :hint="playgroundActions.hint.value" :length="Number(playgroundActions.length.value)" :type="playgroundActions.type.value" :required="playgroundActions.required.value" :disabled="playgroundActions.disabled.value" :loading="playgroundActions.loading.value" data-testid="otp-field-preview" />
</playground>

## Ver também

Consulte a referência de [API do UOtpField](../../api/components/otp-field) para a lista completa de props e eventos.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UButton, UForm, UOtpField } from "../../../dist/components.js"
  import type { ComponentProps } from "vue-component-type-helpers"

  const basicValue = ref("");
  const textValue = ref("");
  const shortValue = ref("");
  const invalidValue = ref("12ab56");
  const requiredSubmits = ref(0);

  const completeValue = ref("");
  const completeCount = ref(0);
  const lastCompleted = ref("");

  function onComplete(value: string) {
    completeCount.value++;
    lastCompleted.value = value;
  }

  type Props = ComponentProps<typeof UOtpField>;
  const playgroundLengthOptions = ["4", "6", "8"];
  const playgroundTypeOptions: Array<Props["type"]> = ["number", "text"];

  const playgroundActions = ref({
    label: {
      type: "text",
      label: "Label",
      value: "Label",
      dataTestid: "otp-field-playground-label"
    },
    hint: {
      type: "text",
      label: "Mensagem",
      value: "Hint",
      dataTestid: "otp-field-playground-hint"
    },
    length: {
      type: "combobox",
      label: "Tamanho",
      value: playgroundLengthOptions[1],
      dataTestid: "otp-field-playground-length",
      items: playgroundLengthOptions
    },
    type: {
      type: "combobox",
      label: "Tipo",
      value: playgroundTypeOptions[0],
      dataTestid: "otp-field-playground-type",
      items: playgroundTypeOptions
    },
    required: {
      type: "checkbox",
      value: false,
      label: "Obrigatório",
      dataTestid: "otp-field-playground-required"
    },
    disabled: {
      type: "checkbox",
      value: false,
      label: "Desabilitado",
      dataTestid: "otp-field-playground-disabled"
    },
    loading: {
      type: "checkbox",
      value: false,
      label: "Carregando",
      dataTestid: "otp-field-playground-loading"
    },
  });
</script>
