# @nexdom/uimed-vue

After cloning this project, **open it inside its devContainer** using [VSCode](https://code.visualstudio.com/download).

> [!Tip]
> On Windows, prefer the "Dev Containers: Clone Repository in Container Volume" command over opening a folder cloned on the host. Host folders mounted into the container are much slower (enough to make mutation tests time out), and clones made with `core.autocrlf=true` before `.gitattributes` was added check files out with CRLF, which fails `vpr check`.

Then, follow the next instructions according to your needs.

_Don't forget to commit your changes using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) messages._

## Development

The next topics will instruct you on how to run what's already inside this project and how to add new features.

### Scripts

The following scripts will help you on your daily basis.

All code that's going to be published in the library is inside the `src` folder. Also, it's written in English, so let's try to keep it standardized.

- Install dependencies:

```bash
vp install
```

- Check environment missing parts:

> [!Tip]
> This might be useful if you got some error due to a missing command/shims or wrong dependency version.

```bash
vp env doctor
```

- Create shims you might need, like `vpr` and `vpx`:

```bash
vp env setup
```

- Run checks (Lint, formatter and type-check):

```bash
vpr check
# Or
vp run check
```

_This script might require `build` first._

- Run the unit tests with coverage (the same command CI runs):

```bash
vp test --coverage
```

- Run mutation tests:

```bash
vpr test:mutations
# Or
vp run test:mutations
```

- Run the E2E tests:

```bash
vpr test:e2e
# Or
vp run test:e2e
```

The E2E tests run in Chromium and in WebKit (Safari's engine). To run them in a single browser, e.g. while debugging, pass its project: `vpr test:e2e --project=chromium` (or `--project=webkit`).

- Run architecture checks:

```bash
vpr depcruise
# Or
vp run depcruise
```

- Help with Vite+ resources:

```bash
vp --help
```

### Architecture

#### Components

Since `@nexdom/uimed-vue` is a framework, we shall not expose any trace of its internal implementations.

To do so, **the following code is recommended for every component**, since it restricts a component use to the exposed API only:

```vue
<script lang="ts">
/**
 * A short description of the component, shown when hovering it in the
 * editor.
 */
export default {
  inheritAttrs: false,
};
</script>

<script setup lang="ts">
// component's implementation
</script>
```

Every component exported publicly from `src/components/index.ts` **must be re-exported with a `U` prefix** on its identifier, while the component's internal file, folder, and component name stay unprefixed. For example, a component internally named `Button` in `src/components/button/button.vue` should be exported as `export { default as UButton } from ...` from the index file. This convention applies to all future public components.

A prop or option that points to a navigation destination is typed `RouteLocationRaw` (from `vue-router`) and named `route` (e.g. the items of `UNavigationMenu`), unless the name says which destination it is (e.g. `help` in `UAppBar`). Don't split it into `to`/`href` props: convert it with `useRouteProps`/`routeToProps` (`src/composables/navigation/use-route-props.ts`), which binds strings starting with `http` as `href` and anything else as the router's `to`.

#### Shared composables

Some props recur across components, and each of them has an internal composable that maps it to Vuetify. **Reuse these composables instead of mapping the prop again**, so every component behaves the same way:

| Props                     | Composable                      | File                                          |
| ------------------------- | ------------------------------- | --------------------------------------------- |
| `fullWidth`, `fullHeight` | `useFullWidth`, `useFullHeight` | `src/composables/dimensions/dimensions.ts`    |
| `alignX`, `alignY`        | `useAlignX`, `useAlignY`        | `src/composables/alignment/alignment.ts`      |
| `color`                   | `useVuetifyColor`               | `src/composables/colors/use-vuetify-color.ts` |

For example, a component with a `fullWidth` prop applies the class `useFullWidth` returns:

```vue
<template>
  <v-btn :class="widthClass">
    <slot />
  </v-btn>
</template>

<script setup lang="ts">
import { useFullWidth } from "@/composables/dimensions/dimensions.ts";

const props = defineProps<{ fullWidth?: boolean }>();
const widthClass = useFullWidth(() => props.fullWidth);
</script>
```

A new prop that does the same as one of these takes its name and type (e.g. `AlignX` from `src/composables/alignment/types.ts`). When a second component needs a mapping that only one component has, move it into a shared composable first. These composables are internal: they aren't exported from `src/composables/index.ts`.

#### Icons

Icons are drawn as inline SVGs with the paths of [`@mdi/js`](https://pictogrammers.com/library/mdi/), which exports one constant per icon, so the apps' bundles only take the icons the library uses. There's no icon font, so `mdi-*` classes draw nothing.

Every icon is in the internal `icons` object in `src/consts/icons.ts`, which maps each name to its path, and every name is public: components accept any of them (e.g. `icon="home"`). To add an icon, add it to that map and to the list on the "Ícones" guide page (`docs/guide/icons.md`), in the same order, and check that `@mdi/js` exports it. The unit test of `src/consts/icons.ts` checks every path, and the page's E2E test fails when the page and the map list different icons.

The components use the same map for the icons they draw on their own (e.g. `icons.help` on the app bar's help button). The map is also the set of aliases of Vuetify's components, which draw some icons by name (e.g. `$clear` in clearable fields), so those names match Vuetify's aliases exactly (e.g. `checkboxOn`), and the map only has the aliases the library's components render. When a component starts rendering a new one, add it to the map and add the component's state to `src/consts/__tests__/icon-aliases.test.ts`. A missing alias draws an empty icon, without a warning.

### Workarounds

- [Instrumenting Vue compiler macro arguments (defineModel/defineOptions/defineProps) produces code the SFC compiler hoists out of the helper's scope](https://github.com/stryker-mutator/stryker-js/issues/6178)
  - To fix it temporarily we adopted [stryker-vue-ignorer](https://github.com/davidlandais/stryker-vue-ignorer), which we should remove as soon as the mentioned issue gets fixed
  - We also have a backup [fork](https://github.com/rafael-perini/stryker-vue-ignorer).
- [oxlint: better vue support](https://github.com/oxc-project/oxc/issues/15761)
  - This issue led us to use `vue-tsc` for `typeCheck`, disabling `vite`'s `typeCheck` config.
  - When the mentioned issue get solved, we should remove `vue-tsc` and enable Vite+ `typeCheck` again.
- Vuetify's skeleton loader sets its loading announcement as camelCase `ariaLabel`/`ariaLive`. On the client they're set as DOM properties, which the browser reflects as the hyphenated attributes, but the server renderer writes them as the invalid `arialabel`/`arialive` attributes, and hydration doesn't fix them
  - To fix it, our components use the internal `SkeletonLoader` (`src/components/skeleton-loader/`), which unsets those keys and passes the hyphenated `aria-label`/`aria-live` instead.
  - When Vuetify sets the hyphenated attributes itself, we should remove `SkeletonLoader` and use Vuetify's skeleton loader again. A failing `SkeletonLoader` unit test after a Vuetify update is the sign: unsetting the camelCase keys would then remove the attributes on the client.
- Vuetify's navigation drawer only expands its rail (`rail` with `expand-on-hover`) on its own `mouseenter`/`mouseleave` events, through an internal hover state, and its `rail` prop can't expand it over the page without pushing the content aside
  - To expand the navigation menu's rail on keyboard focus (and by the search shortcut), and to keep it expanded when the mouse leaves with the focus inside, `useNavigationRail` (`src/composables/navigation/use-navigation-rail.ts`) dispatches synthetic `mouseenter`/`mouseleave` events on the drawer, which its own listeners ignore.
  - When Vuetify expands the rail on focus, or lets it be expanded over the page through a prop, we should remove the synthetic events. Failing unit or E2E tests of the rail's focus after a Vuetify update are the sign that its internal hover state changed.
- Vuetify's tooltip points its activator's `aria-describedby` to the tooltip itself, whose text is hidden (`display: none`) while it's closed, so the element has no description until the tooltip opens. Its default `eager` also keeps every closed tooltip as an element with the `tooltip` role and no visible text (which axe reports as `aria-tooltip-name`), and renders it during hydration, which the server didn't render
  - To fix it, `UTip` (`src/components/tip/tip.vue`) renders the description in a `hidden` element of its own, which `aria-describedby` reads even though it's hidden, points the activator to it through `activator-props`, and turns `eager` off, so the tooltip only exists while open.
  - When Vuetify's tooltip describes its activator while closed, we should remove the hidden element. Its unit test only checks our element, so check the tooltip's own `aria-describedby` after a Vuetify update.

## Documentation

The success of this project also depends on the quality of its documentation.

To help you dealing with that, we prepared a `docs` folder, which will be used to generate documentation pages based on markdown files (thanks to `Vitepress`).

> [!Tip]
> Unlike `src`, the `docs` content is written in Portuguese, since it's aimed mostly at Brazilian users. File and folder names stay in English.

But, that's not everything. Since the best documentation is the one you don't have to open, we ask you to use [JSDoc](https://jsdoc.app/about-getting-started) on the methods you intend to expose from the API. That can be easily accomplished by just typing `/**` and `enter` at the row before your `method` or `attribute`.

JSDoc handles markdown pretty well, so you can easily provide rich format documentations, like code examples, right inside your comments.

When adding a new component or composable, remember to update every place that lists them:

- Its guide page, at `docs/guide/components/<name>.md` (or `docs/guide/composables/<name>.md`).
- Its API page, at `docs/api/components/<name>.md` (or `docs/api/composables/<name>.md`).
- The sidebars (`/guide/` and `/api/`) at `docs/.vitepress/config.ts`.
- The guide index table, at `docs/guide/index.md`.
- The API index list, at `docs/api/index.md`.

To check how your markdown pages are going, just...

- Run docs page:

```bash
vpr docs
# Or
vp run docs
```

> [!Tip]
> The docs theme imports the library from `dist`, not from `src`, so `vpr docs` alone only builds it once. If you're actively editing components and want the docs to keep reflecting your changes, run `vpr dev` (or `vp pack --watch`) on a second terminal alongside `vpr docs:dev`. Still stale? Try clearing `docs/.vitepress/cache`.

## Opening a Pull Request

Following [Semantic Release recommendations](https://semantic-release.org/foundation/supported-branching/#trunk-based-development), this project uses [Trunk-Based Development](https://beyond.minimumcd.org/docs/reference/practices/trunk-based-development/). That said, you might want to read the next instructions before creating your branch and submit it as a Pull Request.

Keep in mind that we only have one long-living branch, which is `main` (our _`trunk`_ branch).

Every short-lived branch must aim to reach `main` sometime. Always through pull requests, of course, since branch `main`, also `beta` and `alpha` eventually, are protected against direct push.

### When to use `main` (_`trunk`_)?

The majority of new features, bug fixes and minor updates (like documentations or CI/CD changes) will come from a short-lived branch (named based on its intention, e.g. "`fix-some-method-behavior`").

Short-lived branches, as mentioned before, originate from branch `main`, and will, as soon as possible, go back to `main` through a Pull Request. As soon as the PR is merged, the origin branch must be deleted.

The diagram below illustrates that workflow:

```mermaid
gitGraph:
    commit id: "Initial commit" tag: "v1.0.0"
    branch fix-something
    checkout fix-something
    commit
    commit
    checkout main
    branch some-feature
    commit
    checkout main
    merge fix-something tag: "v1.0.1"
    checkout some-feature
    commit
    commit
    commit
    checkout main
    branch fix-some-other-thing
    commit
    checkout main
    merge some-feature tag: "v1.1.0"
    branch improve-ci-cd
    commit
    checkout main
    merge improve-ci-cd
    merge fix-some-other-thing tag: "v1.1.1"
```

_Exceptions to this flow will be described on [When to use `beta`?](#when-to-use-beta) and [When to use `alpha`?](#when-to-use-alpha)._

### When to use `beta`?

If you're implementing something that's not production ready for sure (a `pre-release`), or method signatures (API) might still change, prefer using `beta`.

Here, what you'll do is create a branch `beta`, from `main`, if it's not already created. Then open your branch from `beta` and send it back (to `beta`) as a PR when it's ready to be tested.

As soon as all changes inside beta are actually production ready, which must not linger, merge `beta` into `main` using a PR.

_Just like any other branch, as soon as the PR from `beta` to `main` is merged, the branch `beta` must be deleted (at least until a new `beta` is needed)._

_Sometimes merging `beta` straight into `main` won't be possible due to some merge conflicts and the protection rule that prevents pushes (including rebases or merge resolving commits) into `main`, `beta` and `alpha`. To solve it, create an intermediary branch, from `beta`, rebase it with `main` and use it to create your PR. Remember to delete both branches, `beta` and the temporary branch, after merge._

The `beta` branch flow should look something like this:

```mermaid
gitGraph:
    commit id: "Initial commit" tag: "v1.0.0"
    branch beta
    checkout main
    branch fix-something
    checkout fix-something
    commit
    commit
    checkout beta
    branch some-great-feature
    commit
    checkout main
    merge fix-something tag: "v1.0.1"
    checkout some-great-feature
    commit
    commit
    commit
    checkout main
    branch fix-something-else
    commit
    checkout beta
    merge some-great-feature tag: "v1.1.0-beta.1"
    branch improve-ci-cd
    commit
    commit
    commit
    commit
    commit
    commit
    commit
    checkout main
    merge fix-something-else tag: "v1.0.2"
    checkout beta
    merge improve-ci-cd
    checkout main
    merge beta tag: "v1.1.0"
```

### When to use `alpha`?

Sometimes, when you don't even have enough resources to test something, like when you've just created a new project/library from a template, or started to prototype a new feature, you need `alpha`.

Create `alpha` from `main` and work on it just like you would on `beta`. The moment your changes become stable enough for starting test phase, promote them to `beta` by creating a new branch `beta` from `main`, if it's not already there, and push `alpha` into `beta` using a Pull Request.

From that moment on, everything should comply according to [When to use `beta`?](#when-to-use-beta) specifications.

The whole flow will look like this:

```mermaid
gitGraph:
    commit id: "Initial commit"
    branch alpha
    branch setup-ci-cd
    commit
    checkout alpha
    branch setup-docs
    commit
    commit
    checkout alpha
    merge setup-docs tag: "v1.0.0-alpha.1"
    merge setup-ci-cd tag: "v1.0.0-alpha.2"
    branch first-feature
    commit
    commit
    checkout alpha
    merge first-feature tag: "v1.0.0-alpha.3"
    checkout main
    branch beta
    merge alpha tag: "v1.0.0-beta.1"
    branch fix-something
    commit
    checkout beta
    merge fix-something tag: "v1.0.0-beta.2"
    checkout main
    merge beta tag: "v1.0.0"
```

## Publishing

This lib and its documentations will be published by pipelines, with no need of human interference.

So that you know, behind the scenes, the following scripts will run to do that:

- Build the library:

```bash
vpr build
# Or
vp run build
```

- Build docs (`docs:build` is a task defined in `vite.config.ts`, not a `package.json` script, so it runs with `vpr`/`vp run`, which also builds the library first):

```bash
vpr docs:build
# Or
vp run docs:build
```
