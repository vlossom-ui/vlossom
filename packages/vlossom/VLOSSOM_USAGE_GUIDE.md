# Vlossom Usage Guide

Vlossom supports full tree shaking. Import only the components you need to achieve the optimal bundle size!

## Usage

### 0. Basic Usage (Register All Components)

Import `VlossomComponents` to register all components at once.

```typescript
import { createApp } from 'vue';
import { createVlossom, VlossomComponents } from 'vlossom';
import 'vlossom/styles';
import App from './App.vue';

const app = createApp(App);
app.use(
    createVlossom({
        components: VlossomComponents, // Register all components
        theme: 'dark',
        colorScheme: { default: 'blue' },
    }),
);
app.mount('#app');
```

> **Pros**: Use all Vlossom components with a simple import
>
> **Required**: You must specify either VlossomComponents or individual components.
>
> **Note**: If you don't import VlossomComponents, unused components are completely excluded from the bundle!

### 1. Optimized Usage (Tree Shaking)

Import only the components you need for full tree shaking.

```typescript
import { createApp } from 'vue';
import { createVlossom, VsAvatar, VsButton } from 'vlossom';
import 'vlossom/styles';
import App from './App.vue';

const app = createApp(App);
app.use(
    createVlossom({
        components: { VsAvatar, VsButton }, // Required! Only the components you need
        theme: 'dark',
        colorScheme: { VsButton: 'blue' },
    }),
);
app.mount('#app');
```

### 2. Individual Registration (Minimal Bundle)

Register components with Vue's API only, without installing `createVlossom`.

```typescript
import { createApp } from 'vue';
import { VsAvatar, VsButton } from 'vlossom';
import 'vlossom/styles';
// VlossomComponents is not imported → all other components are excluded!
import App from './App.vue';

const app = createApp(App);

// Register individually using Vue's built-in API
app.component('VsAvatar', VsAvatar);
app.component('VsButton', VsButton);

app.mount('#app');
```

> **Limitations**: Without `createVlossom`, the `$vs` instance and the overlay app are not set up.
>
> - `useVlossom()` throws, and `$vs.toast` / `modal` / `alert` / `confirm` / `prompt` are unavailable.
> - Components that rely on the instance, such as `VsModal` and `VsThemeButton`, do not work.
> - Global options (`theme`, `colorScheme`, `styleSet`, `messages`) are not applied.
>
> To keep these features with the smallest bundle, use Optimized Usage instead: `createVlossom({ components: {} })` installs the features without registering any component globally, and you can still import components locally.

> **Styles**: The ES build does not import CSS. Always add `import 'vlossom/styles'` once in your entry file.
>
> **Fonts**: Vlossom does not load web fonts. Load Pretendard yourself, or override `--vs-font-family` to use another font.

## Comparison

|                        | Basic Usage | Optimized Usage | Individual Registration |
| ---------------------- | :---------: | :-------------: | :---------------------: |
| **Ease of Use**        |    Best     |      Good       |        Moderate         |
| **Tree Shaking**       |     No      |      Full       |          Full           |
| **Bundle Size**        |   Largest   |    Smallest     |        Smallest         |
| **Vlossom Features**   |     Yes     |       Yes       |           No            |
| **Component Register** |    Auto     |      Auto       |         Manual          |

## When to Use?

- **Most cases** → Basic Usage (all components available, rapid development)
- **Performance-critical production** → Optimized Usage (full tree shaking)
- **Only presentational components, no Vlossom features** → Individual Registration (see the limitations above)

**Highlights:**

- Full tree shaking support
- Optimal bundle size
- Simple API

**Optimization Process:**

1. **User selects**: Import only the components you need
2. **Explicit registration**: Specify only the components to use in the components option
3. **Bundler analysis**: Components not imported are completely removed
4. **Result**: Optimal bundle size achieved
