<?php
/**
 * WordPress test-suite settings for the integration tests.
 *
 * Used instead of the wp-tests-config.php that wp-env ships, which points at
 * the site's own tables: the test suite empties its tables on every run. Here
 * the tests get their own `wptests_` tables in the test instance's database,
 * so the test site's tables (used by the end-to-end tests) stay untouched.
 *
 * @package wp-env-starter
 */

// WordPress inside the wp-env containers.
define( 'ABSPATH', '/var/www/html/' );

// The database of the wp-env instance the tests run in. wp-env sets these variables.
define( 'DB_NAME', (string) getenv( 'WORDPRESS_DB_NAME' ) );
define( 'DB_USER', (string) getenv( 'WORDPRESS_DB_USER' ) );
define( 'DB_PASSWORD', (string) getenv( 'WORDPRESS_DB_PASSWORD' ) );
define( 'DB_HOST', 'mysql' );
define( 'DB_CHARSET', 'utf8mb4' );
define( 'DB_COLLATE', '' );

// The tests get tables of their own, separate from the site's tables.
$table_prefix = 'wptests_'; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- WordPress reads this variable.

define( 'WP_TESTS_DOMAIN', 'example.org' );
define( 'WP_TESTS_EMAIL', 'admin@example.org' );
define( 'WP_TESTS_TITLE', 'Test Blog' );
define( 'WP_PHP_BINARY', 'php' );

define( 'WP_DEBUG', true );
