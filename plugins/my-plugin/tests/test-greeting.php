<?php
/**
 * Integration tests for My_Plugin\Greeting, with WordPress loaded.
 *
 * @package My_Plugin
 */

namespace My_Plugin\Tests\Integration;

use My_Plugin\Greeting;

/**
 * Reference integration test: the plugin runs inside a real WordPress.
 *
 * Extends the base class by its full name (`\WP_UnitTestCase`): WPCS only
 * recognises test classes written that way.
 */
final class Test_Greeting extends \WP_UnitTestCase {

	/**
	 * The plugin is active: WordPress loaded it and its shortcode exists.
	 */
	public function test_shortcode_is_registered(): void {
		$this->assertTrue( shortcode_exists( Greeting::SHORTCODE ) );
	}

	/**
	 * Use the test factories to create content: WordPress renders the shortcode in a post.
	 */
	public function test_shortcode_renders_in_post_content(): void {
		$post = self::factory()->post->create_and_get(
			array( 'post_content' => '[my_plugin_greeting name="Carlos"]' )
		);

		$html = apply_filters( 'the_content', $post->post_content );

		$this->assertStringContainsString( '<p class="my-plugin-greeting">Hello, Carlos!</p>', $html );
	}

	/**
	 * The block built by `npm run build` is registered.
	 */
	public function test_block_is_registered(): void {
		$this->assertTrue( \WP_Block_Type_Registry::get_instance()->is_registered( 'create-block/my-plugin' ) );
	}
}
