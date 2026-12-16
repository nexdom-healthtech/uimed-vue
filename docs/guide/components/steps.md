---
outline: deep
---

# Etapas

Para guiar o usuário por um fluxo em etapas, como um cadastro dividido em passos, são usados três componentes: `Steps`, a linha de passos, que mostra o passo atual, os concluídos e os que faltam; `StepsContent`, que exibe o conteúdo do passo atual; e `StepsItem`, o conteúdo de cada passo.

Use as etapas quando a ordem importa e o usuário avança de um passo para o outro. Para alternar livremente entre seções, use as [abas](./tabs).

## Uso

O `USteps` recebe na prop `items` a lista de passos, cada um com um `title`, o nome do passo, e, opcionalmente, um `icon`, um `value` e `complete`, que marca o passo como concluído. Logo depois dele vem o `UStepsContent`, com um `UStepsItem` para cada passo, de mesmo `value`.

O `USteps` e o `UStepsContent` compartilham o mesmo `v-model`, que recebe o `value` do passo atual: é ele que liga cada passo ao seu conteúdo. Por isso:

- use a mesma variável no `v-model` dos dois componentes;
- os valores dos passos devem ser únicos, e o `value` de cada `UStepsItem` deve coincidir com o do seu passo;
- coloque o `UStepsContent` logo depois do `USteps`.

Quando o `v-model` está vazio, o primeiro passo é o atual, e o `v-model` recebe o seu valor.

A aplicação controla o fluxo: ela troca o passo atual pelo `v-model`, por exemplo nos botões "Voltar" e "Avançar", e marca como `complete` os passos concluídos. Um passo concluído exibe uma marca de verificação no lugar do seu ícone, e o passo atual é anunciado pelos leitores de tela.

<demo col>
<u-section title="Novo paciente" :actions="basicActions" full-width data-testid="demo-steps-basic-section">
<u-steps v-model="basicStep" :items="basicItems" data-testid="demo-steps-basic" />
<u-steps-content v-model="basicStep" data-testid="demo-steps-basic-content">
  <u-steps-item value="dados"><u-section-content>Nome, data de nascimento e documentos</u-section-content></u-steps-item>
  <u-steps-item value="endereco"><u-section-content>Rua, número, bairro e CEP</u-section-content></u-steps-item>
  <u-steps-item value="confirmacao"><u-section-content>Confira os dados antes de salvar</u-section-content></u-steps-item>
</u-steps-content>
</u-section>
<span data-testid="demo-steps-basic-value">Passo atual: {{ basicStep }}</span>
</demo>

```vue
<template>
  <u-section title="Novo paciente" :actions full-width>
    <u-steps v-model="step" :items />
    <u-steps-content v-model="step">
      <u-steps-item value="dados">
        <u-section-content>Nome, data de nascimento e documentos</u-section-content>
      </u-steps-item>
      <u-steps-item value="endereco">
        <u-section-content>Rua, número, bairro e CEP</u-section-content>
      </u-steps-item>
      <u-steps-item value="confirmacao">
        <u-section-content>Confira os dados antes de salvar</u-section-content>
      </u-steps-item>
    </u-steps-content>
  </u-section>
  Passo atual: {{ step }}
</template>

<script lang="ts" setup>
import { computed, ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import {
  USection,
  USectionContent,
  USteps,
  UStepsContent,
  UStepsItem,
} from "@nexdom/uimed-vue/components";

type SectionAction = NonNullable<ComponentProps<typeof USection>["actions"]>[number];

const steps = [
  { title: "Dados pessoais", value: "dados", icon: "account" },
  { title: "Endereço", value: "endereco", icon: "home" },
  { title: "Confirmação", value: "confirmacao", icon: "clipboardText" },
] as const;

const step = ref<string | number>();
const completed = ref<string[]>([]);
const position = computed(() => steps.findIndex(({ value }) => value === step.value));

const items = computed(() =>
  steps.map((item) => ({ ...item, complete: completed.value.includes(item.value) })),
);

const actions = computed<SectionAction[]>(() => [
  { label: "Voltar", variant: "secondary", disabled: position.value <= 0, onClick: back },
  {
    label: "Avançar",
    disabled: position.value === steps.length - 1,
    onClick: next,
  },
]);

function back() {
  step.value = steps[position.value - 1]!.value;
}

function next() {
  const current = steps[position.value]!.value;
  completed.value = [...new Set([...completed.value, current])];
  step.value = steps[position.value + 1]!.value;
}
</script>
```

## Navegação pelos passos concluídos

Por padrão, os passos não podem ser clicados: o passo atual só muda pelo `v-model`. Com a prop `navigable`, o usuário pode clicar em um passo concluído para voltar a ele. Os passos que ainda não foram concluídos continuam sem poder ser clicados.

<demo col>
<u-section title="Novo paciente" :actions="navigableActions" full-width data-testid="demo-steps-navigable-section">
<u-steps v-model="navigableStep" :items="navigableItems" navigable data-testid="demo-steps-navigable" />
<u-steps-content v-model="navigableStep" data-testid="demo-steps-navigable-content">
  <u-steps-item value="dados"><u-section-content>Nome, data de nascimento e documentos</u-section-content></u-steps-item>
  <u-steps-item value="endereco"><u-section-content>Rua, número, bairro e CEP</u-section-content></u-steps-item>
  <u-steps-item value="confirmacao"><u-section-content>Confira os dados antes de salvar</u-section-content></u-steps-item>
</u-steps-content>
</u-section>
<span data-testid="demo-steps-navigable-value">Passo atual: {{ navigableStep }}</span>
</demo>

```vue
<template>
  <u-section title="Novo paciente" :actions full-width>
    <u-steps v-model="step" :items navigable />
    <u-steps-content v-model="step">
      <!-- Mesmo conteúdo do exemplo anterior -->
    </u-steps-content>
  </u-section>
</template>
```

## Passos sem ícone e sem `value`

O `icon` é opcional. Sem ele, o passo exibe o seu número, a partir de `1`.

O `value` também é opcional. Sem ele, cada passo recebe a sua posição, a partir de `0`, e é ligado ao `UStepsItem` da mesma posição, que também fica sem `value`. Nesse caso, o `v-model` recebe a posição do passo atual. Use `value` em todos os passos ou em nenhum.

<demo col>
<u-steps v-model="indexStep" :items="indexItems" data-testid="demo-steps-index" />
<u-steps-content v-model="indexStep" data-testid="demo-steps-index-content">
  <u-steps-item>Escolha a data e o horário da consulta</u-steps-item>
  <u-steps-item>Informe a forma de pagamento</u-steps-item>
  <u-steps-item>Confira os dados do agendamento</u-steps-item>
</u-steps-content>
<span data-testid="demo-steps-index-value">Passo atual: {{ indexStep }}</span>
</demo>

```vue
<template>
  <u-steps v-model="step" :items />
  <u-steps-content v-model="step">
    <u-steps-item>Escolha a data e o horário da consulta</u-steps-item>
    <u-steps-item>Informe a forma de pagamento</u-steps-item>
    <u-steps-item>Confira os dados do agendamento</u-steps-item>
  </u-steps-content>
  Passo atual: {{ step }}
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { USteps, UStepsContent, UStepsItem } from "@nexdom/uimed-vue/components";

const step = ref<string | number>(1);
const items = [
  { title: "Agendamento", complete: true },
  { title: "Pagamento" },
  { title: "Confirmação" },
];
</script>
```

## Conteúdo sob demanda

O conteúdo de cada passo só é montado quando o passo se torna o atual pela primeira vez. Depois disso, ele continua montado, apenas escondido, ao trocar de passo, mantendo o que o usuário preencheu.

> [!Warning]
> Em um formulário dividido em etapas, os campos dos passos que ainda não foram abertos não estão montados e, por isso, não são validados.

## Ver também

Consulte a referência de API do [USteps](../../api/components/steps), do [UStepsContent](../../api/components/steps-content) e do [UStepsItem](../../api/components/steps-item) para a lista completa de props, eventos e slots.

<script lang="ts" setup>
  import { computed, ref } from "vue"
  import type { ComponentProps } from "vue-component-type-helpers";
  import {
    USection,
    USectionContent,
    USteps,
    UStepsContent,
    UStepsItem,
  } from "../../../dist/components.js"

  type SectionAction = NonNullable<ComponentProps<typeof USection>["actions"]>[number];

  const flowSteps = [
    { title: "Dados pessoais", value: "dados", icon: "account" },
    { title: "Endereço", value: "endereco", icon: "home" },
    { title: "Confirmação", value: "confirmacao", icon: "clipboardText" },
  ] as const;

  function createFlow() {
    const step = ref<string | number>();
    const completed = ref<string[]>([]);
    const position = computed(() => flowSteps.findIndex(({ value }) => value === step.value));

    const items = computed(() =>
      flowSteps.map((item) => ({ ...item, complete: completed.value.includes(item.value) })),
    );

    const actions = computed<SectionAction[]>(() => [
      { label: "Voltar", variant: "secondary", disabled: position.value <= 0, onClick: back },
      { label: "Avançar", disabled: position.value === flowSteps.length - 1, onClick: next },
    ]);

    function back() {
      step.value = flowSteps[position.value - 1]!.value;
    }

    function next() {
      const current = flowSteps[position.value]!.value;
      completed.value = [...new Set([...completed.value, current])];
      step.value = flowSteps[position.value + 1]!.value;
    }

    return { step, items, actions };
  }

  const { step: basicStep, items: basicItems, actions: basicActions } = createFlow();
  const {
    step: navigableStep,
    items: navigableItems,
    actions: navigableActions,
  } = createFlow();

  const indexStep = ref<string | number>(1);
  const indexItems = [
    { title: "Agendamento", complete: true },
    { title: "Pagamento" },
    { title: "Confirmação" },
  ];
</script>
