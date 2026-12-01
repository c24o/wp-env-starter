/**
 * ESLint configuration (`npm run lint:js`): WordPress's defaults, from
 * `@wordpress/scripts`, plus changes for test files and command-line scripts.
 */
const path = require( 'node:path' );
const { globSync } = require( 'node:fs' );
const wordpressConfig = require( '@wordpress/scripts/config/eslint.config.cjs' );

const testFiles = [
	'**/@(test|__tests__)/**/*.{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
	'**/*.@(test|spec).{js,jsx,ts,tsx,mjs,cjs,mts,cts}',
];

/*
 * Test files import test tools (Jest, Testing Library) installed at the root,
 * not in their plugin's or theme's package.json. In each plugin and theme,
 * let test files use the dependencies of both.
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

module.exports = [
	...wordpressConfig,
	...testDependencies,
	commandLineScripts,
];
