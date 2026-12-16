---
outline: deep
---

# Alertas

O componente para alertas se chama `Alert`. Ele exibe uma mensagem que fica na tela, junto ao conteúdo a que se refere, para que o usuário consiga ler, entender e corrigir a situação antes de continuar.

## Alerta ou toast?

- **Alerta (`UAlert`):** quando a informação **precisa ficar na tela**. Ele aparece no meio do conteúdo, logo abaixo do campo ou da lista a que se refere, e só sai quando a situação é resolvida (por exemplo, quando o usuário retira os itens que geram conflito).
- **Toast ([`useToast`](../composables/use-toast)):** quando a informação **não precisa ficar na tela**. É um retorno temporário do resultado de uma ação, que aparece sobre a interface e desaparece sozinho.

O alerta não tem botão de fechar e não some sozinho: exiba-o com `v-if` enquanto a condição existir.

## Propriedades

### Mensagem

A prop `message` define o texto do alerta, que quebra em várias linhas quando não cabe em uma. O texto é exibido como está: HTML não é interpretado.

O alerta ocupa toda a largura do conteúdo em que está.

<demo>
<u-alert
  message="1 cidade marcada já está na área de ação Estatutária de outra Unimed (destacada). Você ainda pode incluí-la, mas confira se a área está correta."
  color="caution"
  data-testid="demo-alert-message"
/>
</demo>

```vue
<template>
  <u-alert
    message="1 cidade marcada já está na área de ação Estatutária de outra Unimed (destacada). Você ainda pode incluí-la, mas confira se a área está correta."
    color="caution"
  />
</template>

<script lang="ts" setup>
import { UAlert } from "@nexdom/uimed-vue/components";
</script>
```

### Cores

A prop `color` define a cor do alerta e o ícone que a acompanha, os mesmos dos toasts:

- `positive`: confirma que algo deu certo.
- `informative` (padrão): traz uma informação útil sobre o conteúdo.
- `caution`: avisa sobre algo que merece atenção, mas não impede a ação.
- `danger`: explica um erro que impede a ação até ser resolvido.

Leitores de tela anunciam o alerta `danger` imediatamente, interrompendo o que estiverem lendo; os das outras cores são anunciados quando o leitor termina o que está lendo. A cor nunca é a única pista: o alerta sempre tem ícone e texto.

<demo>
<u-row>
  <u-column cols="12">
    <u-alert message="Área de ação salva." color="positive" data-testid="demo-alert-positive" />
  </u-column>
  <u-column cols="12">
    <u-alert message="As cidades marcadas serão incluídas a partir do período informado." color="informative" data-testid="demo-alert-informative" />
  </u-column>
  <u-column cols="12">
    <u-alert message="1 cidade marcada já está na área de ação Estatutária de outra Unimed (destacada)." color="caution" data-testid="demo-alert-caution" />
  </u-column>
  <u-column cols="12">
    <u-alert message="2 cidades marcadas já estão na área de ação Estatutária desta Unimed no período informado (destacadas). Retire-as para incluir." color="danger" data-testid="demo-alert-danger" />
  </u-column>
</u-row>
</demo>

```vue
<template>
  <u-row>
    <u-column cols="12">
      <u-alert message="Área de ação salva." color="positive" />
    </u-column>
    <u-column cols="12">
      <u-alert
        message="As cidades marcadas serão incluídas a partir do período informado."
        color="informative"
      />
    </u-column>
    <u-column cols="12">
      <u-alert
        message="1 cidade marcada já está na área de ação Estatutária de outra Unimed (destacada)."
        color="caution"
      />
    </u-column>
    <u-column cols="12">
      <u-alert
        message="2 cidades marcadas já estão na área de ação Estatutária desta Unimed no período informado (destacadas). Retire-as para incluir."
        color="danger"
      />
    </u-column>
  </u-row>
</template>

<script lang="ts" setup>
import { UAlert, UColumn, URow } from "@nexdom/uimed-vue/components";
</script>
```

## Exibindo enquanto a condição existir

Exiba o alerta com `v-if` logo abaixo do conteúdo a que se refere. Ele sai quando a situação é resolvida: no exemplo abaixo, ao desmarcar a cidade que gera o conflito.

<demo>
<u-row>
  <u-column cols="12">
    <u-checkbox v-model="hasConflict" label="Campinas" data-testid="demo-alert-conditional-checkbox" />
  </u-column>
  <u-column v-if="hasConflict" cols="12">
    <u-alert message="Campinas já está na área de ação Estatutária desta Unimed no período informado. Desmarque-a para incluir." color="danger" data-testid="demo-alert-conditional" />
  </u-column>
</u-row>
</demo>

```vue
<template>
  <u-row>
    <u-column cols="12">
      <u-checkbox v-model="hasConflict" label="Campinas" />
    </u-column>
    <u-column v-if="hasConflict" cols="12">
      <u-alert
        message="Campinas já está na área de ação Estatutária desta Unimed no período informado. Desmarque-a para incluir."
        color="danger"
      />
    </u-column>
  </u-row>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UAlert, UCheckbox, UColumn, URow } from "@nexdom/uimed-vue/components";

const hasConflict = ref(true);
</script>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-alert :message="playgroundActions.message.value" :color="playgroundActions.color.value" data-testid="alert-preview" />
</playground>

## Ver também

Consulte a referência de [API do UAlert](../../api/components/alert) para a lista completa de props.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UAlert, UCheckbox, UColumn, URow } from "../../../dist/components.js"
  import type { ComponentProps } from "vue-component-type-helpers";

  type Props = ComponentProps<typeof UAlert>;
  const playgroundColorOptions: Array<Props["color"]> = ["positive", "informative", "caution", "danger"];

  const hasConflict = ref(true);

  const playgroundActions = ref({
    message: {
      type: "text",
      label: "Mensagem",
      value: "Confira as cidades marcadas antes de salvar.",
      dataTestid: "alert-playground-message"
    },
    color: {
      type: "combobox",
      label: "Cor",
      value: playgroundColorOptions[1],
      dataTestid: "alert-playground-color",
      items: playgroundColorOptions
    },
  });
</script>
