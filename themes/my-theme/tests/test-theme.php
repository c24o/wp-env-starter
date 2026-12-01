<?php
/**
 * Integration tests for the theme, with WordPress loaded.
 *
 * @package My_Theme
 */

namespace My_Theme\Tests\Integration;

/**
 * Reference integration test for a theme.
 */
final class Test_Theme extends \WP_UnitTestCase {

	/**
	 * The theme is active, and it's a block theme.
	 */
	public function test_theme_is_the_active_block_theme(): void {
		$this->assertSame( 'my-theme', get_stylesheet() );
		$this->assertTrue( wp_is_block_theme() );
	}

	/**
	 * The styles built by `npm run build` are loaded on the front end.
	 */
	public function test_styles_are_enqueued(): void {
		do_action( 'wp_enqueue_scripts' );

		$this->assertTrue( wp_style_is( 'my-theme', 'enqueued' ) );
	}
}
