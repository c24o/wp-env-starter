#!/usr/bin/env node
/**
 * Prepares the project before a wp-env site starts (`npm run env:start`,
 * `npm run env:test:start`):
 *
 * 1. Creates the folders WordPress writes to (uploads, upgrades), writable by
 *    the containers, which matters with rootless Docker.
 * 2. Builds the plugins and themes that have a build script but no build/
 *    folder yet, as after a fresh clone. WordPress loads blocks from build/:
 *    without it, a plugin made with `@wordpress/create-block` makes WordPress
 *    print notices on every page, which also break logging in.
 */
import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	existsSync,
	globSync,
	mkdirSync,
	readFileSync,
} from 'node:fs';
import path from 'node:path';

const root = path.resolve( import.meta.dirname, '..' );

for ( const dir of [
	'.wp-env-data/uploads',
	'.wp-env-data/upgrade',
	'.wp-env-data/test/uploads',
	'.wp-env-data/test/upgrade',
] ) {
	mkdirSync( path.join( root, dir ), { recursive: true } );
	chmodSync( path.join( root, dir ), 0o777 );
}

const { workspaces = [] } = JSON.parse(
	readFileSync( path.join( root, 'package.json' ), 'utf8' )
);

const unbuilt = workspaces
	.flatMap( ( pattern ) =>
		globSync( `${ pattern }/package.json`, { cwd: root } )
	)
	.map( ( file ) => path.dirname( file ) )
	.filter( ( dir ) => {
		const { scripts = {} } = JSON.parse(
			readFileSync( path.join( root, dir, 'package.json' ), 'utf8' )
		);
		return scripts.build && ! existsSync( path.join( root, dir, 'build' ) );
	} );

for ( const dir of unbuilt ) {
	console.log( `> ${ dir } has never been built: npm run build` );
	const { status } = spawnSync( 'npm', [ 'run', 'build' ], {
		cwd: path.join( root, dir ),
		stdio: 'inherit',
	} );
	if ( status !== 0 ) {
		process.exit( status ?? 1 );
	}
}
