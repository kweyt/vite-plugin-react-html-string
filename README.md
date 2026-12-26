# vite-plugin-react-html-string

Import a React component as a self-contained HTML string with Vite.

The plugin bundles the component, React, and imported CSS into one document. React renders the UI when the host loads the document and runs its inline script.

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import htmlString from 'vite-plugin-react-html-string';

export default defineConfig({ plugins: [htmlString()] });
// Use htmlString({ query: 'embed' }) to import with ?embed instead of ?html.
```

```js
import counterHtml from './Counter.jsx?html';

console.log(counterHtml);
// <!doctype html><meta charset="utf-8">
// <meta name="viewport" content="width=device-width, initial-scale=1">
// <style>…</style>
// <div id="root"></div><script>…</script>
```

### TypeScript

Add this reference to `vite-env.d.ts`:

```ts
/// <reference types="vite-plugin-react-html-string/client" />
```

Or include the types in `tsconfig.json`:

```json
{
	"compilerOptions": {
		"types": ["vite/client", "vite-plugin-react-html-string/client"]
	}
}
```

## Use cases

- **MCP Apps:** Import a React component as HTML directly in your MCP server.
- **Apps with iframes:** Embed a React component using `iframe.srcdoc`.
