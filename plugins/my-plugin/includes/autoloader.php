<?php
/**
 * Autoloader for the plugin's classes.
 *
 * Follows the WordPress file naming rules: the class My_Plugin\Some_Folder\Class_Name
 * lives in includes/some-folder/class-class-name.php.
 *
 * Plain PHP on purpose (no WordPress functions), so unit tests can load classes
 * without WordPress.
 *
 * @package My_Plugin
 */

namespace My_Plugin;

defined( 'ABSPATH' ) || exit;

spl_autoload_register(
	static function ( string $class_name ): void {
		$prefix = __NAMESPACE__ . '\\';

		if ( ! str_starts_with( $class_name, $prefix ) ) {
			return;
		}

		// For My_Plugin\Some_Folder\Class_Name: the folder "some-folder", the file "class-class-name.php".
		$parts = explode( '\\', strtolower( str_replace( '_', '-', substr( $class_name, strlen( $prefix ) ) ) ) );
		$file  = 'class-' . array_pop( $parts ) . '.php';
		$path  = __DIR__ . '/' . ( $parts ? implode( '/', $parts ) . '/' : '' ) . $file;

		if ( is_readable( $path ) ) {
			require_once $path;
		}
	}
);
