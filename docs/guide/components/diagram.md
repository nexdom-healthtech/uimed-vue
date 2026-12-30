---
outline: deep
---

# Diagramas

O componente padrão para exibir diagramas se chama `Diagram`. Ele mostra, somente para leitura, a hierarquia entre registros: um cartão para cada item e linhas até os seus superiores.

## Instalação

O diagrama é desenhado com o pacote `mermaid`, que só as aplicações que usam este componente precisam instalar:

::: code-group

```sh [Vite+]
$ vp add mermaid
```

```sh [npm]
$ npm install mermaid
```

```sh [pnpm]
$ pnpm add mermaid
```

```sh [yarn]
$ yarn add mermaid
```

:::

> [!Warning]
> Sem o pacote, a aplicação não apresenta erro: no lugar do diagrama, aparece só a lista descrita em [Acessibilidade](#acessibilidade).

O pacote só é carregado quando o primeiro diagrama aparece, sem pesar na abertura da aplicação. Enquanto isso, um esqueleto de carregamento é exibido.

## Hierarquia

Cada item tem um `id`, um `title` e, se necessário, um `subtitle`. A propriedade `parentIds` lista os itens diretamente acima, e os itens sem ela ficam no topo. Use `selected` para destacar um item, como o registro consultado na tela.

<demo>
<u-row>
  <u-column>
    <u-diagram label="Localização de Florianópolis" :items="hierarchy" data-testid="demo-diagram-hierarchy" />
  </u-column>
</u-row>
</demo>

```vue
<template>
  <u-diagram label="Localização de Florianópolis" :items />
</template>

<script lang="ts" setup>
import { UDiagram } from "@nexdom/uimed-vue/components";

const items = [
  { id: "brasil", title: "Brasil", subtitle: "País" },
  { id: "sul", title: "Região Sul", subtitle: "Região", parentIds: ["brasil"] },
  { id: "sc", title: "Santa Catarina", subtitle: "Estado", parentIds: ["sul"] },
  { id: "pr", title: "Paraná", subtitle: "Estado", parentIds: ["sul"] },
  {
    id: "florianopolis",
    title: "Florianópolis",
    subtitle: "Capital",
    parentIds: ["sc"],
    selected: true,
  },
];
</script>
```

Um item pode ter mais de um superior. Um `id` em `parentIds` que não está na lista é ignorado.

O diagrama encolhe para caber na largura disponível, sem ultrapassar o seu tamanho natural. Em telas estreitas, os textos de hierarquias largas podem ficar pequenos.

## Atualização dos itens

O diagrama é desenhado de novo quando os itens mudam. Com uma lista vazia, só o fundo é exibido.

<demo>
<u-row>
  <u-column>
    <u-button data-testid="demo-diagram-toggle" @click="toggleItems">{{ items.length ? "Remover itens" : "Adicionar itens" }}</u-button>
  </u-column>
  <u-column>
    <u-diagram label="Estados da Região Sul" :items data-testid="demo-diagram-update" />
  </u-column>
</u-row>
</demo>

```vue
<template>
  <u-row>
    <u-column>
      <u-button @click="toggleItems">
        {{ items.length ? "Remover itens" : "Adicionar itens" }}
      </u-button>
    </u-column>
    <u-column>
      <u-diagram label="Estados da Região Sul" :items />
    </u-column>
  </u-row>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import { UButton, UColumn, UDiagram, URow } from "@nexdom/uimed-vue/components";

const hierarchy = [
  { id: "sul", title: "Região Sul", subtitle: "Região" },
  { id: "pr", title: "Paraná", subtitle: "Estado", parentIds: ["sul"] },
];

const items = ref(hierarchy);

function toggleItems() {
  items.value = items.value.length ? [] : hierarchy;
}
</script>
```

## Acessibilidade

Leitores de tela ignoram o desenho e leem uma lista equivalente, com os textos, os superiores e a seleção de cada item. A prop `label` é o nome dessa lista e não aparece na tela. Diga o que o diagrama mostra, como "Localização de Florianópolis", e não só o tipo, como "Diagrama".

Se o diagrama não puder ser desenhado, por exemplo por uma falha de conexão ao carregar o `mermaid`, essa lista é exibida no lugar dele.

## Ver também

Consulte a referência de [API do UDiagram](../../api/components/diagram) para a lista completa de props.

<script lang="ts" setup>
  import { ref } from "vue"
  import { UButton, UColumn, UDiagram, URow } from "../../../dist/components.js"

  const hierarchy = [
    { id: "brasil", title: "Brasil", subtitle: "País" },
    { id: "sul", title: "Região Sul", subtitle: "Região", parentIds: ["brasil"] },
    { id: "sc", title: "Santa Catarina", subtitle: "Estado", parentIds: ["sul"] },
    { id: "pr", title: "Paraná", subtitle: "Estado", parentIds: ["sul"] },
    { id: "florianopolis", title: "Florianópolis", subtitle: "Capital", parentIds: ["sc"], selected: true },
  ];

  const smallHierarchy = [
    { id: "sul", title: "Região Sul", subtitle: "Região" },
    { id: "pr", title: "Paraná", subtitle: "Estado", parentIds: ["sul"] },
  ];

  const items = ref(smallHierarchy);

  function toggleItems() {
    items.value = items.value.length ? [] : smallHierarchy;
  }
</script>
