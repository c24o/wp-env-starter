<?php
/**
 * WordPress test-suite configuration (read by wp-phpunit).
 *
 * Uses the separate test database created by docker/initdb/, never the site
 * database: the test suite empties its tables on every run.
 *
 * @package wp-env-starter
 */

// WordPress core inside the container (the theme and plugin are mounted into its wp-content).
define( 'ABSPATH', '/var/www/html/' );

define( 'DB_NAME', getenv( 'WORDPRESS_TESTS_DB_NAME' ) );
define( 'DB_USER', getenv( 'WORDPRESS_TESTS_DB_USER' ) );
define( 'DB_PASSWORD', getenv( 'WORDPRESS_TESTS_DB_PASSWORD' ) );
define( 'DB_HOST', getenv( 'WORDPRESS_TESTS_DB_HOST' ) );
define( 'DB_CHARSET', 'utf8mb4' );
define( 'DB_COLLATE', '' );

$table_prefix = 'wptests_'; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited

define( 'WP_TESTS_DOMAIN', 'example.org' );
define( 'WP_TESTS_EMAIL', 'admin@example.org' );
define( 'WP_TESTS_TITLE', 'Test Blog' );
define( 'WP_PHP_BINARY', 'php' );

define( 'WP_DEBUG', true );
