export default function renderHtmlModule(file: string, code: string, style = ''): string {
	if (/<\/script|<!--/iu.test(code) || /<\/style/iu.test(style)) {
		throw new Error(`Cannot safely inline ${file}`);
	}

	const html = `<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${style}</style>
<div id="root"></div><script>${code}</script>`;
	return `export default ${JSON.stringify(html)}`;
}
