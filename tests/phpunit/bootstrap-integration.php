<?php
/**
 * PHPUnit bootstrap for the integration tests (phpunit-integration.xml.dist):
 * loads WordPress with every plugin in plugins/ active and the project's theme.
 *
 * Runs inside the wp-env test instance (`npm run test:integration:php`), which
 * ships WordPress's own test library, matching its WordPress version, in
 * WP_TESTS_DIR. The plugins' scaffolded tests/bootstrap.php files aren't used.
 *
 * @package wp-env-starter
 */

$tests_dir = getenv( 'WP_TESTS_DIR' );

if ( false === $tests_dir || ! is_readable( "$tests_dir/includes/functions.php" ) ) {
	echo 'WordPress test library not found. Start the test instance (`npm run env:test:start`) and run the tests with `npm run test:integration:php`.' . PHP_EOL;
	exit( 1 );
}

$project_root = dirname( __DIR__, 2 );

// The test suite's settings: the tests' own tables, never the site's.
define( 'WP_TESTS_CONFIG_FILE_PATH', __DIR__ . '/wp-tests-config.php' );

// The test suite needs the PHPUnit Polyfills.
define( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH', "$project_root/vendor/yoast/phpunit-polyfills" );

// Gives access to tests_add_filter(), which adds hooks before WordPress loads.
require_once "$tests_dir/includes/functions.php";

/*
 * Every plugin in plugins/ is active, so WordPress loads them itself, in its
 * normal order, as on the site. Nothing is written to the database.
 */
tests_add_filter(
	'pre_option_active_plugins',
	static function (): array {
		static $plugins = null;

		if ( null === $plugins ) {
			$plugins = array();

			// A plugin's main file is the PHP file, in its folder, with a "Plugin Name" header.
			foreach ( glob( WP_PLUGIN_DIR . '/*/*.php' ) as $file ) {
				if ( '' !== get_file_data( $file, array( 'name' => 'Plugin Name' ) )['name'] ) {
					$plugins[] = basename( dirname( $file ) ) . '/' . basename( $file );
				}
			}
		}

		return $plugins;
	}
);

/*
 * The project's theme is active: the first folder in themes/, alphabetically.
 * For a child theme, its parent (the "Template" header) is the template.
 */
$theme_dirs = glob( "$project_root/themes/*", GLOB_ONLYDIR );

if ( ! empty( $theme_dirs ) ) {
	$theme_dir = $theme_dirs[0];

	tests_add_filter( 'pre_option_stylesheet', static fn(): string => basename( $theme_dir ) );
	tests_add_filter(
		'pre_option_template',
		static function () use ( $theme_dir ): string {
			$parent = get_file_data( "$theme_dir/style.css", array( 'template' => 'Template' ) )['template'];

			return '' !== $parent ? $parent : basename( $theme_dir );
		}
	);
}

// Start up the WordPress testing environment.
require "$tests_dir/includes/bootstrap.php";
