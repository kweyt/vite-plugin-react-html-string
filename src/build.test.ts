import { type Rolldown, build } from 'vite';
import { describe, expect, it, vi } from 'vite-plus/test';

import buildHtmlModule from './build.ts';

vi.mock(import('vite'), () => ({ build: vi.fn<typeof build>() }));

const mockBuild = vi.mocked(build, { deep: true, partial: true });

const JS = {
	code: 'console.log("Hello, World!")',
	type: 'chunk',
} as const satisfies Partial<Rolldown.OutputChunk>;
const CSS = {
	fileName: 'app.css',
	source: 'body{color:red}',
	type: 'asset',
} as const satisfies Partial<Rolldown.OutputAsset>;
const APP = ['/project', '/project/App.tsx?html', '/project/App.tsx'] as const;

describe('invalid build results', () => {
	it('rejects a non-array build result', { timeout: 1000 }, async () => {
		expect.hasAssertions();

		mockBuild.mockResolvedValueOnce({ output: [JS] });

		await expect(buildHtmlModule(...APP)).rejects.toThrow(
			new TypeError('Expected an array of Vite build outputs for /project/App.tsx'),
		);
	});

	it('reports the component when Vite returns no bundles', { timeout: 1000 }, async () => {
		expect.hasAssertions();

		mockBuild.mockResolvedValueOnce([]);

		await expect(buildHtmlModule(...APP)).rejects.toThrow(
			'Vite produced no bundle for /project/App.tsx',
		);
	});

	it.each([
		{
			name: 'a second chunk even with a .css extension',
			output: [JS, { fileName: 'other.css', type: 'chunk' }],
		},
		{ name: 'a non-CSS asset', output: [JS, { fileName: 'image.png', type: 'asset' }] },
		{
			name: 'an extra asset after valid CSS',
			output: [JS, CSS, { fileName: 'extra.css', type: 'asset' }],
		},
	] as const)('rejects $name', { timeout: 1000 }, async ({ output }) => {
		expect.hasAssertions();

		mockBuild.mockResolvedValueOnce([{ output: [...output] }]);

		await expect(buildHtmlModule(...APP)).rejects.toThrow(
			'Unexpected output for /project/App.tsx',
		);
	});
});
