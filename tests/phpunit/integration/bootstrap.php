<?php
/**
 * PHPUnit bootstrap for the INTEGRATION tests: loads WordPress (with its test
 * database) with the wp-env-starter theme and wp-env-starter-plugin active.
 *
 * @package wp-env-starter
 */

$project_root = dirname( __DIR__, 3 );

require_once $project_root . '/vendor/autoload.php';

// Settings for the WordPress test suite (wp-phpunit reads this variable).
putenv( 'WP_PHPUNIT__TESTS_CONFIG=' . __DIR__ . '/wp-tests-config.php' ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.runtime_configuration_putenv -- This is how wp-phpunit is configured.

// The WordPress test suite needs to know where the PHPUnit Polyfills are.
define( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH', $project_root . '/vendor/yoast/phpunit-polyfills' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- Constant name is set by the WordPress test suite.

// Gives access to tests_add_filter().
require_once getenv( 'WP_PHPUNIT__DIR' ) . '/includes/functions.php';

// Load our plugin the same way WordPress would.
tests_add_filter(
	'muplugins_loaded',
	static function (): void {
		require WP_CONTENT_DIR . '/plugins/my-plugin/my-plugin.php';
	}
);

// Use our theme without writing to the database (no switch_theme() side effects).
tests_add_filter( 'pre_option_template', static fn(): string => 'my-theme-slug' );
tests_add_filter( 'pre_option_stylesheet', static fn(): string => 'my-theme-slug' );

// Start up the WordPress testing environment.
require getenv( 'WP_PHPUNIT__DIR' ) . '/includes/bootstrap.php';
