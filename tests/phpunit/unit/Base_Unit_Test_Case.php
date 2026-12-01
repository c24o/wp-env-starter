<?php
/**
 * Base class for unit tests (no WordPress loaded).
 *
 * @package wp-env-starter
 */

use Brain\Monkey;
use Brain\Monkey\Functions;
use Yoast\PHPUnitPolyfills\TestCases\TestCase;

/**
 * Sets up Brain Monkey around every test.
 *
 * Brain Monkey fakes WordPress functions: add_action(), add_filter() and the
 * other hook functions work out of the box, and any other function a test
 * needs is faked with Functions\when() or Functions\expect().
 */
abstract class Base_Unit_Test_Case extends TestCase {

	/**
	 * Starts Brain Monkey and fakes the functions the plugin's autoloader uses.
	 */
	protected function set_up(): void {
		parent::set_up();
		Monkey\setUp();

		Functions\when( 'untrailingslashit' )->alias(
			static fn( string $value ): string => rtrim( $value, '/\\' )
		);
		Functions\when( 'validate_file' )->justReturn( 0 );
	}

	/**
	 * Removes the fakes, so no test affects the next one.
	 */
	protected function tear_down(): void {
		Monkey\tearDown();
		parent::tear_down();
	}
}
