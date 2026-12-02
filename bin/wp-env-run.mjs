#!/usr/bin/env node
/**
 * Like `wp-env run`, but the command runs as YOUR user, so it can write to the
 * project (e.g. `wp scaffold`, `composer install`, PHPCS/PHPUnit caches).
 *
 *   node bin/wp-env-run.mjs [--env-cwd=<path>] [--config=<file>] <container> <command...>
 *   npm run wp -- scaffold plugin-tests my-plugin
 *
 * Why: wp-env runs commands as your host uid (usually 1000). With rootless
 * Docker that uid is a different, unprivileged user inside the container, and
 * your files belong to the container's root. So, with rootless Docker, this
 * runs the command as the container's root, which IS your user on the host.
 * With regular Docker (e.g. in CI) it simply calls `wp-env run`.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import path from 'node:path';

const root = path.resolve( import.meta.dirname, '..' );
const wpEnv = path.join( root, 'node_modules', '.bin', 'wp-env' );

// Split our options from the container and command.
const args = process.argv.slice( 2 );
const options = [];
while ( args[ 0 ]?.startsWith( '--' ) ) {
	options.push( args.shift() );
}
const [ container, ...command ] = args;

if ( ! container || command.length === 0 ) {
	console.error(
		'Usage: node bin/wp-env-run.mjs [--env-cwd=<path>] [--config=<file>] <container> <command...>'
	);
	process.exit( 1 );
}

const option = ( name ) =>
	options.find( ( o ) => o.startsWith( `--${ name }=` ) )?.split( '=' )[ 1 ];

const isRootlessDocker = () => {
	try {
		return execFileSync(
			'docker',
			[ 'info', '--format', '{{json .SecurityOptions}}' ],
			{ encoding: 'utf8' }
		).includes( 'name=rootless' );
	} catch {
		return false;
	}
};

const run = ( bin, binArgs ) => {
	const { status } = spawnSync( bin, binArgs, { stdio: 'inherit' } );
	process.exit( status ?? 1 );
};

if ( ! isRootlessDocker() ) {
	// `--`: the command's own options (e.g. --version) must not reach wp-env.
	run( wpEnv, [ 'run', ...options, container, '--', ...command ] );
}

// Where wp-env keeps this environment's docker-compose.yml.
const configArgs = option( 'config' )
	? [ `--config=${ option( 'config' ) }` ]
	: [];
let status;
try {
	status = JSON.parse(
		execFileSync( wpEnv, [ 'status', '--json', ...configArgs ], {
			encoding: 'utf8',
			cwd: root,
		} )
	);
} catch {
	console.error(
		'Could not read the wp-env status. Is the environment running?'
	);
	process.exit( 1 );
}

if ( status.status !== 'running' ) {
	const start = option( 'config' )
		? 'npm run env:test:start'
		: 'npm run env:start';
	console.error(
		`The wp-env environment${ option( 'config' ) ? ` (${ option( 'config' ) })` : '' } isn't running. Start it with \`${ start }\`.`
	);
	process.exit( 1 );
}

// Paths are relative to the WordPress root, as with `wp-env run --env-cwd`.
const cwd = path.posix.resolve( '/var/www/html', option( 'env-cwd' ) ?? '.' );

// WP-CLI refuses to run as root unless told to.
if ( command[ 0 ] === 'wp' ) {
	command.splice( 1, 0, '--allow-root' );
}

run( 'docker', [
	'compose',
	'-f',
	path.join( status.installPath, 'docker-compose.yml' ),
	'exec',
	...( process.stdin.isTTY && process.stdout.isTTY ? [] : [ '-T' ] ),
	'--user',
	'0:0',
	// Composer warns when it runs as root; here root is you.
	'-e',
	'COMPOSER_ALLOW_SUPERUSER=1',
	'-w',
	cwd,
	container,
	// New files: rw-r--r-- (the container's default would be rw-rw-rw-).
	'sh',
	'-c',
	'umask 022; exec "$@"',
	'sh',
	...command,
] );
