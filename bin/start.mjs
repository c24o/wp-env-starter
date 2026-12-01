#!/usr/bin/env node
/**
 * Runs `npm start` (wp-scripts in watch mode) in every plugin and theme at once.
 *
 * `npm run start --workspaces` runs them one after another, and a watcher never
 * ends, so only the first one would run. This starts them side by side.
 * Plugins and themes are the npm "workspaces" listed in the root package.json.
 */
import { globSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { concurrently } from 'concurrently';

const root = path.resolve( import.meta.dirname, '..' );
const readJson = ( file ) => JSON.parse( readFileSync( file, 'utf8' ) );

const { workspaces = [] } = readJson( path.join( root, 'package.json' ) );

const commands = workspaces
	.flatMap( ( pattern ) =>
		globSync( `${ pattern }/package.json`, { cwd: root } )
	)
	.filter( ( file ) => readJson( path.join( root, file ) ).scripts?.start )
	.map( ( file ) => ( {
		command: 'npm start',
		cwd: path.join( root, path.dirname( file ) ),
		// plugins/my-plugin/package.json → my-plugin
		name: path.basename( path.dirname( file ) ),
	} ) );

if ( commands.length === 0 ) {
	console.log( 'No plugin or theme has a "start" script.' );
	process.exit( 0 );
}

const { result } = concurrently( commands, {
	prefixColors: [ 'auto' ],
	killOthersOn: [ 'failure' ],
} );

result.catch( () => process.exit( 1 ) );
