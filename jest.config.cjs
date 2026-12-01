/**
 * Jest configuration: unit tests for the JavaScript of the wp-env-starter theme and plugin.
 *
 * Run on the host (no Docker needed): npm run test:unit:js
 *
 * @wordpress/scripts 37 runs Vitest by default; `wp-scripts test-unit-jest` keeps
 * Jest but no longer supplies WordPress's defaults, so they are set here.
 * See node_modules/@wordpress/scripts/docs/vitest-migration.md ("Keep an existing Jest suite").
 */
module.exports = {
	// WordPress's Jest defaults: jsdom browser environment, test file names, mocks for CSS imports…
	preset: '@wordpress/jest-preset-default',

	// Compile JSX and modern JavaScript the same way the block build does.
	transform: {
		'\\.[jt]sx?$': [
			'babel-jest',
			{ presets: [ '@wordpress/babel-preset-default' ] },
		],
	},

	// Only look for tests here (not in node_modules, the WordPress install, etc.).
	roots: [ '<rootDir>/tests/js' ],

	// The theme and plugin are symlinks to another repository. Node resolves a file's
	// imports (e.g. @wordpress/element) from its REAL location, where there's no
	// node_modules, so also look in this project's node_modules.
	modulePaths: [ '<rootDir>/node_modules' ],
};
