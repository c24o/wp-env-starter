/**
 * Jest configuration: unit tests for the JavaScript and TypeScript of every
 * plugin and theme. Run them with `npm run test:unit:js` (no Docker needed).
 *
 * Tests live next to the code they test: `*.test.js`, `*.test.ts`, or files in
 * a `test/` or `__tests__/` folder, inside each plugin's or theme's src/.
 *
 * `@wordpress/scripts` 37 runs Vitest by default; `wp-scripts test-unit-jest` keeps
 * Jest but no longer supplies WordPress's defaults, so they are set here.
 * See node_modules/@wordpress/scripts/docs/vitest-migration.md ("Keep an existing Jest suite").
 */
module.exports = {
	// WordPress's Jest defaults: jsdom browser environment, test file names, mocks for CSS imports…
	preset: '@wordpress/jest-preset-default',

	// Compile JSX, TypeScript and modern JavaScript the same way the build does.
	transform: {
		'\\.[cm]?[jt]sx?$': [
			'babel-jest',
			{ presets: [ '@wordpress/babel-preset-default' ] },
		],
	},

	// Packages in node_modules aren't compiled, except these: they ship only
	// ES modules, which Jest can't load. They're used by @wordpress/block-editor.
	transformIgnorePatterns: [
		'/node_modules/(?!(uuid|marked|@wordpress/theme|parsel-js)/)',
	],

	// Only look for tests in the plugins' and themes' source code.
	roots: [ '<rootDir>/plugins', '<rootDir>/themes' ],
	testPathIgnorePatterns: [ '/node_modules/', '/build/', '/vendor/' ],

	// A new project may have no JavaScript tests yet.
	passWithNoTests: true,
};
