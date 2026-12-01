<?php
/**
 * PHPUnit bootstrap for the unit tests (phpunit.xml.dist): no WordPress, no database.
 *
 * PHPUnit, Brain Monkey and Base_Unit_Test_Case come from Composer's autoloader,
 * which vendor/bin/phpunit loads. This file only makes the plugins' and themes'
 * classes available. It doesn't load their main files: those run WordPress code
 * as soon as they load, and WordPress isn't here.
 *
 * @package wp-env-starter
 */

// Plugin and theme files start with `defined( 'ABSPATH' ) || exit;`. The value is never used.
define( 'ABSPATH', '/wordpress-is-not-loaded/' );

$project_root = dirname( __DIR__, 2 );

foreach ( array( 'plugins', 'themes' ) as $packages_dir ) {
	foreach ( glob( "$project_root/$packages_dir/*", GLOB_ONLYDIR ) as $package ) {
		// The package's class autoloader, by convention. It runs no WordPress code.
		if ( is_readable( "$package/includes/autoloader.php" ) ) {
			require_once "$package/includes/autoloader.php";
		}

		// Optional: anything else the package's unit tests need.
		if ( is_readable( "$package/tests/unit/bootstrap.php" ) ) {
			require_once "$package/tests/unit/bootstrap.php";
		}
	}
}
