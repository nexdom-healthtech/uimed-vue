# USideContent

Componente para exibir conteúdo em um painel que desliza da direita da tela, sobre a página, como os filtros de uma listagem.
O título e as ações ficam fixos enquanto o conteúdo rola. Todo painel apresenta um botão "Fechar" no canto superior direito. Deve ser utilizado dentro do [UMain](./main).

O painel tem 400px de largura e ocupa a altura da tela abaixo do menu superior, sobre o conteúdo e o rodapé da página. Em celulares, ocupa toda a largura da tela.

## Props

| Prop         | Tipo                         | Padrão  | Descrição                                                                                                                                                           |
| ------------ | ---------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `modelValue` | `boolean`                    | `false` | Indica se o painel está aberto. Use com `v-model`.                                                                                                                  |
| `title`      | `string`                     |         | Título do painel, em texto simples (HTML não é interpretado), em uma única linha: títulos longos são cortados com reticências. Também é o nome acessível do painel. |
| `actions`    | [`SectionAction[]`](#action) |         | Botões exibidos no rodapé do painel, alinhados à direita, nesta ordem. Uma ação sem `variant` é `primary`. Sem ações, o rodapé não é exibido.                       |
| `dataTestid` | `string`                     |         | Id do componente para uso em testes automatizados.                                                                                                                  |

### `Action`

Estende [`UButtonProps`](./button#props) com as seguintes propriedades adicionais:

| Prop      | Tipo              | Descrição                                                                                                                                               |
| --------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `label`   | `string`          | Texto exibido no botão de ação.                                                                                                                         |
| `onClick` | `(event) => void` | Chamado quando o botão de ação é clicado. Não é chamado enquanto a ação está `disabled` ou `loading`. O painel continua aberto: feche-o pelo `v-model`. |

## Eventos

| Evento              | Retorno   | Descrição                                                                                                                                           |
| ------------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `update:modelValue` | `boolean` | Retorna `false` quando o usuário fecha o painel pelo botão "Fechar", pela tecla `Esc`, por um clique fora dele ou pelo botão "voltar" do navegador. |

## Slots

| Slot      | Descrição                                                     |
| --------- | ------------------------------------------------------------- |
| `default` | Conteúdo exibido dentro do painel, entre o título e as ações. |

## Exemplo

```vue
<template>
  <u-main>
    <u-button variant="secondary" @click="openFilters">Filtros</u-button>

    <u-side-content v-model="open" title="Filtros" :actions="actions">
      <u-checkbox v-model="draft" label="Somente incompletos" />
    </u-side-content>
  </u-main>
</template>

<script lang="ts" setup>
import { ref } from "vue";
import type { ComponentProps } from "vue-component-type-helpers";
import { UButton, UCheckbox, UMain, USideContent } from "@nexdom/uimed-vue/components";

type SideContentAction = NonNullable<ComponentProps<typeof USideContent>["actions"]>[number];

const open = ref(false);
const incomplete = ref(false);
const draft = ref(false);

const actions: SideContentAction[] = [
  {
    label: "Limpar filtros",
    variant: "secondary",
    onClick: () => (draft.value = false),
  },
  { label: "Aplicar", onClick: apply },
];

function openFilters() {
  draft.value = incomplete.value;
  open.value = true;
}

function apply() {
  incomplete.value = draft.value;
  open.value = false;
}
</script>
```
