import { describe, expect, it } from 'vite-plus/test';

import renderHtmlModule from './html.ts';

describe('inline HTML modules', () => {
	it('exports a complete HTML document when CSS is omitted', { timeout: 1000 }, () => {
		expect.hasAssertions();

		const html = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style></style>
<div id="root"></div><script>start()</script>`;

		expect(renderHtmlModule('App.jsx', 'start()')).toBe(
			`export default ${JSON.stringify(html)}`,
		);
	});

	it(
		'preserves Unicode, escapes, newlines and JavaScript template literals',
		{ timeout: 1000 },
		() => {
			expect.hasAssertions();

			const code = `const text = "世界\\n🌍";
render(\`Hello, \${text}!\`);`;
			const style = 'body::before { content: "Γεια 👋"; }\nbody { color: red; }';
			const source = renderHtmlModule('App.tsx', code, style);

			expect(JSON.parse(source.slice('export default '.length))).toContain(
				`<style>${style}</style>\n<div id="root"></div><script>${code}</script>`,
			);
		},
	);
});

describe('inline tag safety', () => {
	it.each([
		{ code: String.raw`render("<\/script>")`, name: 'an escaped script closing tag' },
		{ code: 'render("</style>")', name: 'a style closing tag' },
	] as const)('preserves $name in JavaScript', { timeout: 1000 }, ({ code }) => {
		expect.hasAssertions();

		const source = renderHtmlModule('App.jsx', code);

		expect(JSON.parse(source.slice('export default '.length))).toContain(
			`<script>${code}</script>`,
		);
	});

	it('preserves a script closing tag in CSS', { timeout: 1000 }, () => {
		expect.hasAssertions();

		const style = 'body::after { content: "</script>"; }';
		const source = renderHtmlModule('App.jsx', 'start()', style);

		expect(JSON.parse(source.slice('export default '.length))).toContain(
			`<style>${style}</style>`,
		);
	});

	it.each(['</script>', '</ScRiPt >', '<!--'])(
		'rejects %s in JavaScript',
		{ timeout: 1000 },
		(marker) => {
			expect.hasAssertions();
			expect(() => renderHtmlModule('App.jsx', `render("${marker}")`)).toThrow(
				'Cannot safely inline App.jsx',
			);
		},
	);

	it.each(['</style>', '</StYlE >'])('rejects %s in CSS', { timeout: 1000 }, (marker) => {
		expect.hasAssertions();
		expect(() => renderHtmlModule('App.tsx', 'start()', `/* ${marker} */`)).toThrow(
			'Cannot safely inline App.tsx',
		);
	});
});
