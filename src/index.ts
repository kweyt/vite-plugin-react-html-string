import type { Plugin } from 'vite';

import buildHtmlModule from './build.ts';

/**
 * @param {object} [options] - Plugin options.
 * @param {string} [options.query] - Import query key without the leading `?`. Defaults to `html`.
 * @returns {Plugin} A Vite plugin that imports React components as HTML strings.
 * @example
 * ```ts
 * // Match imports like './Counter.jsx?embed'.
 * htmlString({ query: 'embed' });
 * ```
 */
export default function htmlString({ query = 'html' }: { readonly query?: string } = {}): Plugin {
	return {
		load: {
			filter: { id: /\.[jt]sx\?[^?]+$/u },
			handler(entry): Promise<string> | undefined {
				const [file = '', key] = entry.split('?');

				if (key !== query) {
					return globalThis.undefined;
				}
				return buildHtmlModule(this.environment.config.root, entry, file);
			},
		},

		name: 'vite-plugin-react-html-string',
	};
}
