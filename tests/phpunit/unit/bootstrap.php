<?php
/**
 * PHPUnit bootstrap for the UNIT tests: no WordPress, no database.
 *
 * WordPress functions our code calls are faked per test with Brain Monkey
 * (see Base_Unit_Test_Case).
 *
 * @package wp-env-starter
 */

$project_root = dirname( __DIR__, 3 );

// PHPUnit, Brain Monkey and the other dev tools.
require_once $project_root . '/vendor/autoload.php';

// Our files start with `defined( 'ABSPATH' ) || exit;`. The value is never used.
define( 'ABSPATH', '/wordpress-is-not-loaded/' ); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound -- WordPress's own constant.

// The plugin's autoloader looks for classes under this folder.
define( 'MY_PLUGIN_DIR', $project_root . '/plugins/my-plugin/' );
require_once MY_PLUGIN_DIR . 'includes/helpers/autoloader.php';

require_once __DIR__ . '/Base_Unit_Test_Case.php';
