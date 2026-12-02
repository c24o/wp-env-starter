#!/usr/bin/env node
/**
 * Sets up a new project created from this template: its name, the lowest PHP
 * and WordPress versions it supports, the sample plugin and theme, and your
 * Xdebug IP.
 *
 *   npm run init                     asks every question (with defaults)
 *   npm run init -- --dry-run        shows what would change, writes nothing
 *   npm run init -- --yes [flags]    no questions: flags, or the defaults
 *
 * Flags: --vendor=<vendor> --name=<project-slug> --title="<Project Title>"
 *        --php=<x.y> --wp=<x.y> --plugin=keep|remove
 *        --theme=rename|remove --theme-name="<Theme Name>" --theme-slug=<slug>
 *        --xdebug-ip=<ip> --skip-install --force
 *
 * It reads the current values from the files, so it can run again later, e.g.
 * to raise the lowest PHP version. It never changes git, but it refuses to run
 * with uncommitted changes (unless --force or --dry-run), so `git diff` shows
 * exactly what it changed and `git checkout .` undoes it.
 */
import { execFileSync } from 'node:child_process';
import {
	existsSync,
	globSync,
	readFileSync,
	renameSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { createInterface } from 'node:readline/promises';

const root = path.resolve( import.meta.dirname, '..' );
const SAMPLE_PLUGIN = 'plugins/my-plugin';

/* ------------------------------------------------------------------------ *
 * Options
 * ------------------------------------------------------------------------ */

const flags = Object.fromEntries(
	process.argv.slice( 2 ).map( ( arg ) => {
		const [ key, ...value ] = arg.replace( /^--/, '' ).split( '=' );
		return [ key, value.length ? value.join( '=' ) : true ];
	} )
);
const dryRun = Boolean( flags[ 'dry-run' ] );
const interactive = ! flags.yes;

/*
 * Start from a clean git working tree, so init's changes can be reviewed
 * (git diff) and undone, without mixing with yours.
 */
if ( ! dryRun && ! flags.force ) {
	let status = null;
	try {
		status = execFileSync( 'git', [ 'status', '--porcelain' ], {
			cwd: root,
			encoding: 'utf8',
			stdio: [ 'ignore', 'pipe', 'ignore' ],
		} );
	} catch {
		console.log(
			'Note: not a git repository, so the changes can’t be reviewed with git.\n'
		);
	}
	if ( status ) {
		const files = status.trimEnd().split( '\n' );
		console.error(
			[
				'There are uncommitted changes. Commit or stash them first, so you can review',
				'(git diff) and undo what init changes. Or run it anyway with --force.',
				'',
				...files.slice( 0, 10 ).map( ( line ) => `  ${ line }` ),
				...( files.length > 10
					? [ `  … and ${ files.length - 10 } more` ]
					: [] ),
			].join( '\n' )
		);
		process.exit( 1 );
	}
}

/* ------------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------------ */

const file = ( relative ) => path.join( root, relative );
const read = ( relative ) => readFileSync( file( relative ), 'utf8' );
const readJson = ( relative ) => JSON.parse( read( relative ) );

const changes = [];

/**
 * Applies `transform` to a file's content; records it if the content changes.
 *
 * @param {string}                      relative  Path from the project root.
 * @param {(content: string) => string} transform Returns the new content.
 */
function edit( relative, transform ) {
	if ( ! existsSync( file( relative ) ) ) {
		return;
	}
	const before = read( relative );
	const after = transform( before );
	if ( after !== before ) {
		changes.push( `edit    ${ relative }` );
		if ( ! dryRun ) {
			writeFileSync( file( relative ), after );
		}
	}
}

function editJson( relative, transform ) {
	edit( relative, ( content ) => {
		const data = JSON.parse( content );
		transform( data );
		return JSON.stringify( data, null, '\t' ) + '\n';
	} );
}

function remove( relative ) {
	changes.push( `remove  ${ relative }` );
	if ( ! dryRun ) {
		rmSync( file( relative ), { recursive: true, force: true } );
	}
}

function move( from, to ) {
	if ( from === to ) {
		return;
	}
	changes.push( `rename  ${ from } → ${ to }` );
	if ( ! dryRun ) {
		renameSync( file( from ), file( to ) );
	}
}

function create( relative, content ) {
	changes.push(
		`${ existsSync( file( relative ) ) ? 'edit  ' : 'create' }  ${ relative }`
	);
	if ( ! dryRun ) {
		writeFileSync( file( relative ), content );
	}
}

/**
 * Every text file under a folder, except dependencies and builds.
 *
 * @param {string} dir Folder, from the project root.
 * @return {string[]} Paths from the project root.
 */
const filesIn = ( dir ) =>
	globSync( `${ dir }/**/*`, { cwd: root } ).filter(
		( relative ) =>
			! /(^|\/)(node_modules|build|vendor)(\/|$)/.test( relative ) &&
			statSync( file( relative ) ).isFile() &&
			! readFileSync( file( relative ) ).includes( 0 ) // Not binary.
	);

/**
 * Whether a folder has nothing left but `exclude` (which is being removed).
 *
 * @param {string} dir     Folder, from the project root.
 * @param {string} exclude Entry being removed, from the project root.
 * @return {boolean} True when `exclude` is the only entry.
 */
const onlyEntryIs = ( dir, exclude ) =>
	globSync( `${ dir }/*`, { cwd: root } ).every(
		( entry ) => entry === exclude
	);

const escapeXml = ( text ) =>
	text.replace(
		/[&<>"]/g,
		( c ) => `&${ { '&': 'amp', '<': 'lt', '>': 'gt', '"': 'quot' }[ c ] };`
	);

const escapeRegExp = ( text ) => text.replace( /[.*+?^${}()|[\]\\]/g, '\\$&' );

/**
 * The names derived from a slug.
 *
 * @param {string} slug E.g. "my-shop".
 * @return {{slug: string, snake: string, namespace: string}} E.g. my-shop, my_shop, My_Shop.
 */
const namesOf = ( slug ) => ( {
	slug,
	snake: slug.replaceAll( '-', '_' ),
	namespace: slug
		.split( '-' )
		.map( ( word ) => word.charAt( 0 ).toUpperCase() + word.slice( 1 ) )
		.join( '_' ),
} );

const slugify = ( text ) =>
	text
		.toLowerCase()
		.normalize( 'NFD' )
		.replace( /[\u0300-\u036f]/g, '' )
		.replace( /[^a-z0-9]+/g, '-' )
		.replace( /^-|-$/g, '' );

const titleOf = ( slug ) =>
	slug
		.split( '-' )
		.map( ( word ) => word.charAt( 0 ).toUpperCase() + word.slice( 1 ) )
		.join( ' ' );

/* ------------------------------------------------------------------------ *
 * Current values, read from the files
 * ------------------------------------------------------------------------ */

const [ currentVendor, currentName ] =
	readJson( 'composer.json' ).name.split( '/' );
const currentTitle = read( 'phpcs.xml.dist' ).match(
	/<ruleset name="([^"]+)"/
)[ 1 ];
const currentPhp = readJson( '.wp-env.json' ).phpVersion;
const currentWp = read( 'phpcs.xml.dist' ).match(
	/name="minimum_wp_version" value="([^"]+)"/
)[ 1 ];
const currentTheme = globSync( 'themes/*/style.css', { cwd: root } )
	.map( ( style ) => path.basename( path.dirname( style ) ) )
	.sort()[ 0 ];
const currentThemeName = currentTheme
	? read( `themes/${ currentTheme }/style.css` )
			.match( /Theme Name:\s*(.+)/ )[ 1 ]
			.trim()
	: null;
const hasSamplePlugin = existsSync( file( SAMPLE_PLUGIN ) );

/* ------------------------------------------------------------------------ *
 * Questions
 * ------------------------------------------------------------------------ */

const readline = interactive
	? createInterface( { input: process.stdin } )
	: null;
// Reading lines through the iterator also works when the answers are piped in.
const lines = readline?.[ Symbol.asyncIterator ]();

/**
 * Prints a question and returns the line typed in answer.
 *
 * @param {string} text The question.
 * @return {Promise<string>} The answer, trimmed.
 */
async function prompt( text ) {
	process.stdout.write( text );
	const { value, done } = await lines.next();
	if ( done ) {
		console.error( '\nNo answer: the input ended.' );
		process.exit( 1 );
	}
	if ( ! process.stdin.isTTY ) {
		console.log( value ); // Show piped answers.
	}
	return value.trim();
}

async function ask( question, flag, fallback, validate = () => true ) {
	let answer = flags[ flag ];
	if ( answer === undefined && readline ) {
		answer = await prompt( `${ question } [${ fallback }]: ` );
	}
	answer =
		answer === undefined || answer === '' || answer === true
			? fallback
			: String( answer );
	if ( ! validate( answer ) ) {
		console.error( `Invalid value for ${ flag }: "${ answer }"` );
		if ( flags[ flag ] !== undefined || ! readline ) {
			process.exit( 1 );
		}
		return ask( question, flag, fallback, validate );
	}
	return answer;
}

const isSlug = ( value ) => /^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test( value );
const isVersion = ( value ) => /^\d+\.\d+$/.test( value );
const isIp = ( value ) =>
	value === 'none' ||
	/^(\d{1,3}\.){3}\d{1,3}$/.test( value ) ||
	/^[a-z0-9.-]+$/i.test( value );

console.log(
	'Set up the project. Press Enter to keep the value in brackets.\n'
);

const vendor = await ask(
	'Vendor (Composer vendor, npm scope)',
	'vendor',
	currentVendor,
	isSlug
);
const name = await ask( 'Project slug', 'name', currentName, isSlug );
const title = await ask(
	'Project title',
	'title',
	name === currentName ? currentTitle : titleOf( name ),
	Boolean
);
const php = await ask(
	'Lowest PHP version (x.y)',
	'php',
	currentPhp,
	isVersion
);
const wp = await ask(
	'Lowest WordPress version (x.y)',
	'wp',
	currentWp,
	isVersion
);

const plugin = hasSamplePlugin
	? await ask(
			`Sample plugin (${ SAMPLE_PLUGIN }): keep or remove`,
			'plugin',
			'keep',
			( value ) => [ 'keep', 'remove' ].includes( value )
		)
	: 'none';

let theme = 'none';
let themeName = null;
let themeSlug = null;
if ( currentTheme ) {
	theme = await ask(
		`Theme (themes/${ currentTheme }): rename or remove`,
		'theme',
		'rename',
		( value ) => [ 'rename', 'remove' ].includes( value )
	);
	if ( theme === 'rename' ) {
		themeName = await ask(
			'Theme name',
			'theme-name',
			currentThemeName === 'My Theme' ? title : currentThemeName,
			Boolean
		);
		themeSlug = await ask(
			'Theme slug',
			'theme-slug',
			slugify( themeName ),
			isSlug
		);
	}
}

const xdebugIp = await ask(
	'Your IP for Xdebug (htaccess.local), or "none"',
	'xdebug-ip',
	'none',
	isIp
);

/* ------------------------------------------------------------------------ *
 * Summary
 * ------------------------------------------------------------------------ */

const summary = [
	[ 'Composer package', `${ vendor }/${ name }` ],
	[ 'npm package', `@${ vendor }/${ name }` ],
	[ 'Title', title ],
	[ 'Lowest PHP', php ],
	[ 'Lowest WordPress', wp ],
	[ 'Sample plugin', plugin ],
	[
		'Theme',
		theme === 'rename'
			? `rename to "${ themeName }" (themes/${ themeSlug })`
			: theme,
	],
	[ 'Xdebug IP', xdebugIp ],
];
console.log(
	'\n' +
		summary
			.map( ( [ k, v ] ) => `  ${ k.padEnd( 17 ) } ${ v }` )
			.join( '\n' ) +
		'\n'
);

if ( readline && ! dryRun ) {
	const confirm = await prompt( 'Apply these changes? [y/N]: ' );
	if ( ! /^y(es)?$/i.test( confirm ) ) {
		console.log( 'Nothing changed.' );
		process.exit( 0 );
	}
}
readline?.close();

/* ------------------------------------------------------------------------ *
 * Sample plugin (first, so nothing below edits a plugin about to go)
 * ------------------------------------------------------------------------ */

if ( plugin === 'remove' ) {
	// Keep the folder, even empty: wp-env maps it into WordPress.
	if ( onlyEntryIs( 'plugins', SAMPLE_PLUGIN ) ) {
		create( 'plugins/.gitkeep', '' );
	}
	remove( SAMPLE_PLUGIN );
}

/* ------------------------------------------------------------------------ *
 * Project name
 * ------------------------------------------------------------------------ */

editJson( 'composer.json', ( data ) => {
	data.name = `${ vendor }/${ name }`;
} );
editJson( 'package.json', ( data ) => {
	data.name = `@${ vendor }/${ name }`;
} );
edit( 'phpcs.xml.dist', ( content ) =>
	content.replace(
		/<ruleset name="[^"]+">/,
		`<ruleset name="${ escapeXml( title ) }">`
	)
);
for ( const relative of filesIn( 'tests/phpunit' ) ) {
	edit( relative, ( content ) =>
		content.replace( /@package \S+/g, `@package ${ name }` )
	);
}
// Rename the VS Code workspace file, unless there are several: only one could take the name.
const workspaceFiles = globSync( '*.code-workspace', { cwd: root } );
if ( workspaceFiles.length === 1 ) {
	move( workspaceFiles[ 0 ], `${ name }.code-workspace` );
} else if ( workspaceFiles.length > 1 ) {
	console.log(
		`Note: several .code-workspace files (${ workspaceFiles.join(
			', '
		) }): none renamed.`
	);
}

/* ------------------------------------------------------------------------ *
 * Lowest PHP and WordPress versions
 * ------------------------------------------------------------------------ */

const [ phpMajor, phpMinor ] = php.split( '.' ).map( Number );
const phpId = phpMajor * 10000 + phpMinor * 100;

// The .wp-env files are edited as text, to keep their formatting.
const wpEnvConfigs = [ '.wp-env.json', '.wp-env.test.json' ];
for ( const relative of wpEnvConfigs ) {
	edit( relative, ( content ) =>
		content.replace( /("phpVersion":\s*")[^"]*(")/, `$1${ php }$2` )
	);
}
editJson( 'composer.json', ( data ) => {
	data.require.php = `>=${ php }`;
	data.config.platform.php = `${ php }.0`;
} );
edit( 'phpstan.neon.dist', ( content ) =>
	content
		.replace( /phpVersion: \d+/, `phpVersion: ${ phpId }` )
		.replace( /must support \([\d.]+\)/, `must support (${ php })` )
);

// VS Code's PHP IntelliSense (Intelephense). These files have comments: edited as text.
for ( const relative of [
	'.vscode/settings.json',
	...globSync( '*.code-workspace', { cwd: root } ),
] ) {
	edit( relative, ( content ) =>
		content.replace(
			/("intelephense\.environment\.phpVersion":\s*")[^"]*(")/,
			`$1${ php }.0$2`
		)
	);
}

const rulesets = [
	'phpcs.xml.dist',
	...globSync(
		'{plugins,themes}/*/{.phpcs.xml,phpcs.xml,.phpcs.xml.dist,phpcs.xml.dist}',
		{
			cwd: root,
		}
	),
];
for ( const relative of rulesets ) {
	edit( relative, ( content ) =>
		content
			.replace( /(name="testVersion" value=")[^"]*(")/, `$1${ php }-$2` )
			.replace(
				/(name="minimum_wp_version" value=")[^"]*(")/,
				`$1${ wp }$2`
			)
	);
}

// Plugin and theme headers, and readme.txt files.
const headerFiles = [
	...globSync( 'plugins/*/*.php', { cwd: root } ),
	...globSync( 'plugins/*/readme.txt', { cwd: root } ),
	...globSync( 'themes/*/{style.css,readme.txt}', { cwd: root } ),
];
for ( const relative of headerFiles ) {
	edit( relative, ( content ) =>
		content
			.replace( /^(\s*\*?\s*Requires PHP:\s*)[\d.]+/m, `$1${ php }` )
			.replace( /^(\s*\*?\s*Requires at least:\s*)[\d.]+/m, `$1${ wp }` )
	);
}

/* ------------------------------------------------------------------------ *
 * Theme
 * ------------------------------------------------------------------------ */

if ( theme === 'rename' ) {
	const from = namesOf( currentTheme );
	const to = namesOf( themeSlug );
	const replaceNames = ( content ) =>
		content
			.replace(
				new RegExp( escapeRegExp( currentThemeName ), 'g' ),
				themeName
			)
			.replace(
				new RegExp( escapeRegExp( from.namespace ), 'g' ),
				to.namespace
			)
			.replace( new RegExp( escapeRegExp( from.snake ), 'g' ), to.snake )
			.replace( new RegExp( escapeRegExp( from.slug ), 'g' ), to.slug );

	for ( const relative of filesIn( `themes/${ currentTheme }` ) ) {
		edit( relative, replaceNames );
	}
	edit( `themes/${ currentTheme }/style.css`, ( content ) =>
		content.replace(
			/^(Description:\s*).*$/m,
			`$1Block theme of ${ title }.`
		)
	);
	for ( const relative of [ ...wpEnvConfigs, 'phpcs.xml.dist' ] ) {
		edit( relative, replaceNames );
	}
	// Files named after the theme, e.g. tests/e2e/my-theme.spec.ts.
	for ( const relative of filesIn( `themes/${ currentTheme }` ) ) {
		const base = path.basename( relative );
		if ( base.includes( from.slug ) ) {
			move(
				relative,
				path.join(
					path.dirname( relative ),
					base.replaceAll( from.slug, to.slug )
				)
			);
		}
	}
	move( `themes/${ currentTheme }`, `themes/${ themeSlug }` );
}

if ( theme === 'remove' ) {
	if ( onlyEntryIs( 'themes', `themes/${ currentTheme }` ) ) {
		create( 'themes/.gitkeep', '' );
	}
	remove( `themes/${ currentTheme }` );
	// No theme to map and activate.
	for ( const relative of wpEnvConfigs ) {
		edit( relative, ( content ) =>
			content
				.replace( /^\s*"themes":\s*\[[^\]]*\],?\n/m, '' )
				.replace( / && wp theme activate [a-z0-9-]+(?=\\")/, '' )
		);
	}
	// The root ruleset checks packages without one of their own: use the project's names.
	const project = namesOf( name );
	edit( 'phpcs.xml.dist', ( content ) =>
		content
			.replace(
				`<element value="${ currentTheme }"/>`,
				`<element value="${ project.slug }"/>`
			)
			.replace(
				`<element value="${ namesOf( currentTheme ).snake }"/>`,
				`<element value="${ project.snake }"/>`
			)
	);
}

/* ------------------------------------------------------------------------ *
 * Xdebug
 * ------------------------------------------------------------------------ */

if ( xdebugIp !== 'none' ) {
	// htaccess.local: htaccess plus the Xdebug host, before the WordPress rules.
	const xdebug = `# Xdebug: send debugging sessions to this machine.\n<IfModule mod_php.c>\n\tphp_value xdebug.client_host ${ xdebugIp }\n</IfModule>\n\n`;
	create(
		'htaccess.local',
		read( 'htaccess' ).replace(
			'# BEGIN WordPress',
			xdebug + '# BEGIN WordPress'
		)
	);

	const override = existsSync( file( '.wp-env.override.json' ) )
		? readJson( '.wp-env.override.json' )
		: {};
	override.mappings = {
		...override.mappings,
		'.htaccess': './htaccess.local',
	};
	create(
		'.wp-env.override.json',
		JSON.stringify( override, null, '\t' ) + '\n'
	);
}

/* ------------------------------------------------------------------------ *
 * Done
 * ------------------------------------------------------------------------ */

console.log( dryRun ? 'Would change:' : 'Changed:' );
console.log(
	changes.length
		? [ ...new Set( changes ) ]
				.map( ( change ) => `  ${ change }` )
				.join( '\n' )
		: '  nothing'
);

if ( dryRun ) {
	process.exit( 0 );
}

if ( ! flags[ 'skip-install' ] && changes.length ) {
	console.log(
		'\nUpdating package-lock.json and the plugins and themes (npm install)…'
	);
	execFileSync( 'npm', [ 'install', '--no-audit', '--no-fund' ], {
		cwd: root,
		stdio: 'inherit',
	} );
}

console.log( `
Next steps:
  npm run env:start                       (or restart it: npm run env:stop && npm run env:start)
  npm run composer -- update --lock       composer.lock after the name/PHP changes
  npm run build
  npm run lint && npm test
` );
