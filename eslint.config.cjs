/**
 * ESLint configuration (`npm run lint:js`): WordPress's defaults, from
 * `@wordpress/scripts`, plus changes for test files and command-line scripts.
 */
const path = require( 'node:path' );
const { globSync } = require( 'node:fs' );
const wordpressPlugin = require( '@wordpress/eslint-plugin' );
const wordpressConfig = require( '@wordpress/scripts/config/eslint.config.cjs' );

const endToEndTestFiles = [ '**/tests/e2e/**/*.{js,ts}' ];

const testFiles = [
	'**/@(test|__tests__)/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
	'**/*.@(test|spec).{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
	...endToEndTestFiles,
];

// End-to-end tests (Playwright): WordPress's rules for them.
const endToEndTests = wordpressPlugin.configs[ 'test-playwright' ].map(
	( config ) => ( { ...config, files: endToEndTestFiles } )
);

/*
 * Test files import test tools (Vitest, Testing Library, Playwright) installed
 * at the root, not in their plugin's or theme's package.json. In each plugin
 * and theme, let test files use the dependencies of both.
 */
const testDependencies = globSync( '{plugins,themes}/*/package.json', {
	cwd: __dirname,
} ).map( ( file ) => {
	const dir = path.dirname( file );

	return {
		files: testFiles.map( ( pattern ) => `${ dir }/${ pattern }` ),
		rules: {
			'import/no-extraneous-dependencies': [
				'error',
				{
					peerDependencies: true,
					includeTypes: true,
					packageDir: [ path.join( __dirname, dir ), __dirname ],
				},
			],
		},
	};
} );

// The project's command-line scripts print to the terminal.
const commandLineScripts = {
	files: [ 'bin/**' ],
	rules: { 'no-console': 'off' },
};

/*
 * Tell the TypeScript parser where the project is. Otherwise it guesses from
 * the ESLint config files it finds, and fails with "multiple candidate
 * TSConfigRootDirs" when it finds more than one.
 */
const typeScriptRoot = {
	files: [ '**/*.{ts,tsx,mts,cts}' ],
	languageOptions: { parserOptions: { tsconfigRootDir: __dirname } },
};

module.exports = [
	...wordpressConfig,
	typeScriptRoot,
	...endToEndTests,
	...testDependencies,
	commandLineScripts,
];
