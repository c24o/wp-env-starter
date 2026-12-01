<?php
/**
 * Base class for the unit tests of every plugin and theme (no WordPress loaded).
 *
 * Loaded by Composer's autoloader (autoload-dev in composer.json), which
 * vendor/bin/phpunit loads, so a plugin's unit tests can extend it directly.
 *
 * @package wp-env-starter
 */

use Brain\Monkey;
use Mockery\Adapter\Phpunit\MockeryPHPUnitIntegration;
use Yoast\PHPUnitPolyfills\TestCases\TestCase;

/**
 * Sets up Brain Monkey around every test.
 *
 * Brain Monkey fakes WordPress functions: add_action(), add_filter() and the
 * other hook functions work out of the box, and any other function a test
 * needs is faked with Brain\Monkey\Functions\when() or Functions\expect().
 *
 * The polyfills' TestCase runs the same tests on PHPUnit 9 to 12; use its
 * set_up() and tear_down() instead of setUp() and tearDown().
 */
abstract class Base_Unit_Test_Case extends TestCase {

	// Counts Brain Monkey expectations (Functions\expect()) as assertions.
	use MockeryPHPUnitIntegration;

	/**
	 * Starts Brain Monkey.
	 */
	protected function set_up(): void {
		parent::set_up();
		Monkey\setUp();
	}

	/**
	 * Removes the fakes, so no test affects the next one.
	 */
	protected function tear_down(): void {
		Monkey\tearDown();
		parent::tear_down();
	}
}
