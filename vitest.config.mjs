/**
 * Vitest configuration: unit tests for the JavaScript and TypeScript of every
 * plugin and theme. Run them with `npm run test:unit:js` (no Docker needed).
 *
 * Tests live next to the code they test, as `*.test.js`, `*.test.jsx`,
 * `*.test.ts` or `*.test.tsx` files in each plugin's or theme's src/.
 *
 * Set up as the migration guide of `@wordpress/scripts` describes:
 * node_modules/@wordpress/scripts/docs/vitest-migration.md.
 */
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';

/**
 * How to parse each kind of source file.
 *
 * Vite only reads JSX in .jsx and .tsx files, but `@wordpress/create-block`
 * writes JSX in .js files (e.g. edit.js): parse .js files as JSX too, so the
 * generated code stays as it is.
 *
 * @param {string} id The file's path.
 * @return {Object|undefined} The parser's settings; undefined to skip the file.
 */
function parserConfig( id ) {
	if ( /\.(c|m)?jsx?$/.test( id ) ) {
		return { syntax: 'ecmascript', jsx: true };
	}
	if ( /\.(c|m)?ts$/.test( id ) ) {
		return { syntax: 'typescript', tsx: false };
	}
	if ( id.endsWith( '.tsx' ) ) {
		return { syntax: 'typescript', tsx: true };
	}
	return undefined;
}

export default defineConfig( {
	plugins: [ react( { parserConfig } ) ],
	test: {
		include: [ '{plugins,themes}/*/src/**/*.test.{js,jsx,ts,tsx}' ],

		// A browser-like environment, for React components.
		environment: 'jsdom',

		// Tests import describe, it, expect… from 'vitest'.
		globals: false,

		// Undo every mock after each test.
		restoreMocks: true,

		setupFiles: [ './vitest.setup.mjs' ],

		// Pre-bundle the WordPress block editor packages with Vite, once, then cache
		// them: Node can't load @wordpress/blocks, which imports a JSON file without
		// the `with { type: 'json' }` attribute Node requires.
		deps: {
			optimizer: {
				client: {
					enabled: true,
					include: [
						'@wordpress/block-editor',
						'@wordpress/blocks',
						// With them, so tests and components share a single React.
						'react',
						'react/jsx-runtime',
						'react-dom',
						'react-dom/client',
						'@testing-library/react',
					],
				},
			},
		},

		// A new project may have no JavaScript tests yet.
		passWithNoTests: true,
	},
} );
