<?php
/**
 * Theme setup.
 *
 * @package My_Theme
 */

namespace My_Theme;

defined( 'ABSPATH' ) || exit;

add_action( 'after_setup_theme', __NAMESPACE__ . '\\setup' );
add_action( 'wp_enqueue_scripts', __NAMESPACE__ . '\\enqueue_assets' );

/**
 * Loads the theme's compiled styles in the editor too, so it matches the front end.
 */
function setup(): void {
	add_editor_style( 'build/style-index.css' );
}

/**
 * Loads the theme's compiled styles on the front end.
 *
 * Built by `npm run build` into build/. build/index.js is built
 * too: enqueue it here once the theme has front-end behaviour.
 */
function enqueue_assets(): void {
	$asset_file = get_theme_file_path( 'build/index.asset.php' );

	// Not built yet.
	if ( ! is_readable( $asset_file ) ) {
		return;
	}

	$asset = require $asset_file;

	wp_enqueue_style(
		'my-theme',
		get_theme_file_uri( 'build/style-index.css' ),
		array(),
		$asset['version']
	);
}
