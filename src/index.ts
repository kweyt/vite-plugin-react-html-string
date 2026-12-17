import { build, type Plugin } from 'vite';

export function htmlString({ query = 'html' } = {}): Plugin {
	return {
		name: 'vite-plugin-react-html-string',
		load: {
			filter: { id: /\.[jt]sx\?[^?]+$/ },
			async handler(entry) {
				const [file, key] = entry.split('?');
				if (key !== query) return;

				const result = await build({
					root: this.environment.config.root,
					configFile: false,
					envDir: false,
					logLevel: 'error',
					define: { 'process.env.NODE_ENV': '"production"' },
					oxc: { jsx: { runtime: 'automatic', development: false } },
					build: {
						write: false,
						lib: { entry, name: 'App', fileName: 'app', formats: ['iife'] },
					},
					plugins: [
						{
							name: 'html-string:react',
							load: (id) =>
								id === entry
									? `
              import { createRoot } from 'react-dom/client'
              import App from ${JSON.stringify(file)}
              createRoot(document.getElementById('root')).render(<App />)
            `
									: null,
						},
					],
				});

				if (!Array.isArray(result) || !result[0]) this.error('Missing bundle');
				const [js, css, extra] = result[0].output;
				if (extra || (css && (css.type !== 'asset' || !css.fileName.endsWith('.css'))))
					this.error(`Unexpected output for ${file}`);

				const style = String(css?.source ?? '');
				if (/<\/script|<!--/i.test(js.code) || /<\/style/i.test(style))
					this.error(`Cannot safely inline ${file}`);

				const html = `<!doctype html><meta charset="utf-8"><style>${style}</style>
<div id="root"></div><script>${js.code}</script>`;
				return `export default ${JSON.stringify(html)}`;
			},
		},
	};
}
