# vite-plugin-react-html-string

Import a React component as a self-contained HTML string with Vite 8.
The consuming project needs `react` and `react-dom`.

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { htmlString } from 'vite-plugin-react-html-string';

export default defineConfig({ plugins: [htmlString()] });
```

```ts
import html from './App.tsx?html';
```
