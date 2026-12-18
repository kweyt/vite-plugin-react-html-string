import { type InlineConfig, build } from 'vite';

import renderHtmlModule from './html.ts';

const createBuildConfig = (root: string, entry: string, file: string): InlineConfig => ({
	build: {
		lib: { entry, fileName: 'app', formats: ['iife'], name: 'App' },
		write: false,
	},
	configFile: false,
	define: { 'process.env.NODE_ENV': '"production"' },
	envDir: false,
	logLevel: 'error',
	oxc: { jsx: { development: false, runtime: 'automatic' } },
	plugins: [
		{
			load(id): string | undefined {
				if (id !== entry) {
					return globalThis.undefined;
				}
				return `
					import { createRoot } from 'react-dom/client'
					import App from ${JSON.stringify(file)}
					createRoot(document.getElementById('root')).render(<App />)
				`;
			},
			name: 'html-string:react',
		},
	],
	root,
});

export default async function buildHtmlModule(
	root: string,
	entry: string,
	file: string,
): Promise<string> {
	const result = await build(createBuildConfig(root, entry, file));
	if (!Array.isArray(result)) {
		throw new TypeError(`Expected an array of Vite build outputs for ${file}`);
	}

	const [bundle] = result;
	if (!bundle) {
		throw new Error(`Vite produced no bundle for ${file}`);
	}

	const [js, css, extra] = bundle.output;
	if (extra || (css && (css.type !== 'asset' || !css.fileName.endsWith('.css')))) {
		throw new Error(`Unexpected output for ${file}`);
	}

	return renderHtmlModule(file, js.code, css && String(css.source));
}
