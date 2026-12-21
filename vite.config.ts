import { defineConfig } from 'vite-plus';

export default defineConfig({
	fmt: {
		singleQuote: true,
		sortImports: {},
		sortPackageJson: { sortScripts: true },
		tabWidth: 4,
		useTabs: true,
	},

	lint: {
		categories: {
			correctness: 'error',
			nursery: 'warn',
			pedantic: 'error',
			perf: 'error',
			restriction: 'error',
			style: 'error',
			suspicious: 'error',
		},
		jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
		options: {
			typeAware: true,
			typeCheck: true,
		},
		plugins: [
			'eslint',
			'import',
			'jsx-a11y',
			'node',
			'oxc',
			'promise',
			'typescript',
			'unicorn',
			'vitest',
			'jsdoc',
		],
		rules: {
			'import/consistent-type-specifier-style': 'off',
			'import/no-default-export': 'off',
			'import/unambiguous': 'off',
			'one-var': 'off',
			'oxc/no-async-await': 'off',
			'vitest/no-importing-vitest-globals': 'off',
		},
	},

	pack: {
		deps: {
			resolveDepSubpath: true,
		},
		dts: {
			generator: 'tsrs',
		},
		exports: {
			customExports: {
				'./client': { types: './client.d.ts' },
			},
		},
	},

	staged: {
		'*': 'vp check --fix',
	},
});
