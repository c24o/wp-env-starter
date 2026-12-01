<?php
/**
 * Greeting class.
 *
 * @package My_Plugin
 */

namespace My_Plugin;

defined( 'ABSPATH' ) || exit;

/**
 * Adds the [my_plugin_greeting name="..."] shortcode.
 *
 * Reference for the plugin's PHP code: a namespaced class in its own file
 * (loaded by includes/autoloader.php), whose register() method adds the hooks,
 * with logic small enough to unit test without WordPress.
 */
final class Greeting {

	/**
	 * Shortcode tag.
	 */
	public const SHORTCODE = 'my_plugin_greeting';

	/**
	 * Adds the class's hooks.
	 */
	public function register(): void {
		add_shortcode( self::SHORTCODE, array( $this, 'render_shortcode' ) );
	}

	/**
	 * Renders the shortcode.
	 *
	 * @param array<string, string>|string $atts Shortcode attributes (an empty string when there are none).
	 * @return string The greeting, as HTML.
	 */
	public function render_shortcode( $atts ): string {
		$atts = shortcode_atts( array( 'name' => '' ), $atts, self::SHORTCODE );

		return '<p class="my-plugin-greeting">' . esc_html( self::message( $atts['name'] ) ) . '</p>';
	}

	/**
	 * Returns the greeting for a name, or for "World" when the name is empty.
	 *
	 * @param string $name Name of the person to greet.
	 * @return string The translated greeting, not escaped.
	 */
	public static function message( string $name ): string {
		$name = trim( $name );

		if ( '' === $name ) {
			$name = __( 'World', 'my-plugin' );
		}

		/* translators: %s: Name of the person to greet. */
		return sprintf( __( 'Hello, %s!', 'my-plugin' ), $name );
	}
}
