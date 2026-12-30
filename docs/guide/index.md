---
outline: deep
---

# O que é UIMed-Vue?

É um framework de UI, para [Vuejs](https://vuejs.org/), com diversos componentes e funções reutilizáveis entre eles (_components_ e _composables_).

> [!Danger]
> Construído para atender um design system específico e, portanto, eliminando a necessidade de qualquer esforço para sua estilização.
>
> Portanto, evite o uso de CSS ou estilizações paralelas enquanto estiver trabalhando com este framework.

## Casos de uso

### Componentes

São recursos que permitem a elaboração e reutilização de interface gráfica.

Os componentes a seguir possuem exemplos práticos de utilização dentro desta documentação.

| Recurso                                                                | Descrição                                                |
| ---------------------------------------------------------------------- | -------------------------------------------------------- |
| [Botões](./components/button)                                          | Componente de botão.                                     |
| [Botões de ícone](./components/icon-button)                            | Componente de botão que exibe apenas um ícone.           |
| [Campos com máscara](./components/mask-field)                          | Componente para campo de texto com máscara.              |
| [Campos com preenchimento automático](./components/autocomplete-field) | Componente para autocomplete/combobox.                   |
| [Caixas de seleção](./components/checkbox)                             | Componente para caixa de seleção.                        |
| [Campos de código](./components/otp-field)                             | Componente para códigos de uso único (OTP).              |
| [Campos de arquivo](./components/file-field)                           | Componente para seleção de arquivos.                     |
| [Campos de data e hora](./components/date-time-field)                  | Componente para campo de data e/ou hora.                 |
| [Campos de opções](./components/radio)                                 | Componente para escolher uma única opção.                |
| [Campos de texto](./components/text-field)                             | Componente para campo de texto.                          |
| [Chips](./components/chips)                                            | Componente para exibir filtros, status e outros itens.   |
| [Componente base](./components/main)                                   | Componente raiz.                                         |
| [Componentes de layout](./components/layout)                           | Componentes para seguir o grid system.                   |
| [Abas](./components/tabs)                                              | Componente para organizar conteúdo em abas.              |
| [Alertas](./components/alert)                                          | Componente para mensagens que ficam na tela.             |
| [Agrupador de Conteúdo](./components/section)                          | Componente para agrupar conteúdo.                        |
| [Conteúdo Expansível](./components/details)                            | Componente para expandir e recolher conteúdo.            |
| [Diagramas](./components/diagram)                                      | Componente para exibir a hierarquia entre registros.     |
| [Dicas](./components/tip)                                              | Componente para exibir dicas junto a um elemento.        |
| [Etapas](./components/steps)                                           | Componente para guiar o usuário por um fluxo em etapas.  |
| [Formulários](./components/form)                                       | Componente de formulário.                                |
| [Imagens](./components/img)                                            | Componente para apresentação de imagens.                 |
| [Janelas modais](./components/dialog)                                  | Componente para apresentar conteúdo em janelas modais.   |
| [Links](./components/link)                                             | Componente para links de texto.                          |
| [Listagens](./components/data-set)                                     | Componente para listagem de dados.                       |
| [Painéis laterais](./components/side-content)                          | Componente para apresentar conteúdo em painéis laterais. |
| [Tabelas](./components/table)                                          | Componente para apresentação de dados em tabelas.        |
| [Tabelas avançadas](./components/advanced-table)                       | Componente de tabela com ordenação, paginação e seleção. |
| [Transição de páginas](./components/page-transition)                   | Componente para animar a troca de páginas.               |

### Composables

São funções que possibilitam a reutilização de recursos entre diversos componentes.

As composables a seguir possuem exemplos práticos de utilização dentro desta documentação.

| Recurso                                                    | Descrição                                                                          |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [Toasts](./composables/use-toast)                          | Composables para apresentar mensagens `toast`.                                     |
| [RunOrToast](./composables/use-run-or-toast)               | Composables para executar métodos e apresentar mensagens `toast` em caso de falha. |
| [Diálogos](./composables/use-dialog)                       | Composables para apresentar diálogos.                                              |
| [Confirmações](./composables/use-confirm)                  | Composables para executar ações após a confirmação do usuário.                     |
| [Alterações não salvas](./composables/use-unsaved-changes) | Composables para evitar a perda de alterações não salvas ao sair da página.        |
