---
outline: deep
---

# Dicas

O componente para exibir um texto curto junto a um elemento se chama `Tip`.

A dica aparece enquanto o ponteiro do mouse está sobre o elemento ou enquanto ele tem o foco do teclado, e some ao sair dele ou ao pressionar `Esc`. Ela aparece abaixo do elemento, centralizada, e muda de lado quando não há espaço na tela. Os leitores de tela anunciam o texto da dica como a descrição do elemento, depois do nome dele.

Envolva com o `UTip` um elemento interativo, como um botão, um link ou um campo: a dica se liga ao primeiro elemento que pode receber o foco dentro dele. Não use dicas em textos ou ícones soltos, que não recebem o foco do teclado, nem para informações indispensáveis, já que a dica só aparece ao passar o mouse ou focar o elemento.

## Propriedades

### Descrição

A prop `description`, obrigatória, recebe o texto da dica.

<demo data-testid="demo-description" items-center>
<u-tip description="Salva o rascunho sem enviar a guia" data-testid="tip-demo-button">
<u-button variant="secondary">Salvar rascunho</u-button>
</u-tip>
<u-tip description="Guia de uso e referência de API da biblioteca">
<u-link route="https://nexdom-healthtech.github.io/uimed-vue/">Documentação</u-link>
</u-tip>
</demo>

```vue
<template>
  <u-tip description="Salva o rascunho sem enviar a guia">
    <u-button variant="secondary">Salvar rascunho</u-button>
  </u-tip>
  <u-tip description="Guia de uso e referência de API da biblioteca">
    <u-link route="https://nexdom-healthtech.github.io/uimed-vue/">Documentação</u-link>
  </u-tip>
</template>

<script lang="ts" setup>
import { UButton, ULink, UTip } from "@nexdom/uimed-vue/components";
</script>
```

### Botões de ícone

Em um [IconButton](./icon-button), a `label` já é o nome do botão anunciado pelos leitores de tela. Por isso, a `description` da dica deve complementar a `label`, e não repeti-la, para que o leitor de tela não anuncie o mesmo texto duas vezes.

<demo data-testid="demo-icon-button">
<u-tip description="Preferências do sistema e da sua conta" data-testid="tip-demo-icon-button">
<u-icon-button icon="cog" label="Configurações" />
</u-tip>
<u-tip description="Consultas e exames marcados para hoje">
<u-icon-button icon="calendar" label="Agenda" />
</u-tip>
</demo>

```vue
<template>
  <u-tip description="Preferências do sistema e da sua conta">
    <u-icon-button icon="cog" label="Configurações" />
  </u-tip>
  <u-tip description="Consultas e exames marcados para hoje">
    <u-icon-button icon="calendar" label="Agenda" />
  </u-tip>
</template>

<script lang="ts" setup>
import { UIconButton, UTip } from "@nexdom/uimed-vue/components";
</script>
```

## Playground

Experimente as combinações de props do componente.

<playground v-model:actions="playgroundActions">
<u-tip :description="playgroundActions.description.value" data-testid="tip-preview">
<u-button>Pré-visualização</u-button>
</u-tip>
</playground>

## Ver também

Consulte a referência de [API do UTip](../../api/components/tip) para a lista completa de props e slots.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UButton, UIconButton, ULink, UTip } from "../../../dist/components.js"

  const playgroundActions = ref({
    description: {
      type: "text",
      label: "Descrição",
      value: "Texto da dica",
      dataTestid: "tip-playground-description"
    },
  })
</script>
