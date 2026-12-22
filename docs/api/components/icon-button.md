# UIconButton

Componente para botões que exibem apenas um ícone.
O ícone é ignorado pelos leitores de tela, que anunciam no lugar dele o texto de `label`.
O texto de `label` também é exibido como uma [dica](./tip) enquanto o botão está sob o ponteiro do mouse ou com o foco do teclado.

## Props

| Prop         | Tipo                                                                                             | Padrão      | Descrição                                                                                                                                                                                                            |
| ------------ | ------------------------------------------------------------------------------------------------ | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `icon`       | [`Icon`](../../guide/icons)                                                                      |             | **Obrigatória.** Ícone exibido no botão. Um dos nomes listados em [Ícones](../../guide/icons).                                                                                                                       |
| `label`      | `string`                                                                                         |             | **Obrigatória.** Nome do botão anunciado pelos leitores de tela no lugar do ícone e exibido como dica. Deve descrever a ação do botão (exemplo: `"Editar paciente"`), e não o desenho do ícone (exemplo: `"Lápis"`). |
| `variant`    | `"primary" \| "secondary"`                                                                       | `"primary"` | Estilo do botão: `primary` preenche um círculo com a cor do botão, e `secondary` exibe apenas o ícone, sem preenchimento, para ações que se repetem na página, como as de cada linha de uma tabela.                  |
| `color`      | `"primary" \| "secondary" \| "tertiary" \| "positive" \| "informative" \| "caution" \| "danger"` | `"primary"` | Aplica uma cor ao botão: ao preenchimento, na variante `primary`, ou ao ícone, em um tom mais escuro, na variante `secondary`.                                                                                       |
| `dataTestid` | `string`                                                                                         |             | Aplica atributo `data-testid` para testes sobre o componente.                                                                                                                                                        |

## Eventos

| Evento  | Retorno                                                                     | Descrição                                                                                               |
| ------- | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `click` | [`MouseEvent`](https://developer.mozilla.org/pt-BR/docs/Web/API/MouseEvent) | Disparado quando o botão é clicado. Com um ouvinte, o botão exibe um efeito de onda ao ser pressionado. |

Não há slots.

## Exemplo

```vue
<template>
  <u-icon-button icon="fileDocument" label="Abrir guia" color="secondary" @click="onClick" />
</template>

<script lang="ts" setup>
import { UIconButton } from "@nexdom/uimed-vue/components";

function onClick(event: MouseEvent) {
  console.log("Botão clicado!", event);
}
</script>
```
