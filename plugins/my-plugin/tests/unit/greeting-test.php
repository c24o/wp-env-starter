<?php
/**
 * Unit tests for My_Plugin\Greeting.
 *
 * @package My_Plugin
 */

namespace My_Plugin\Tests\Unit;

use Brain\Monkey\Functions;
use My_Plugin\Greeting;

/**
 * Reference unit test: fakes WordPress functions with Brain Monkey.
 *
 * Extends the base class by its full name (`\Base_Unit_Test_Case`), not through
 * a `use` statement: WPCS only recognises test classes written that way.
 *
 * @covers \My_Plugin\Greeting
 */
final class Greeting_Test extends \Base_Unit_Test_Case {

	/**
	 * Fakes the WordPress functions every test here needs.
	 */
	protected function set_up(): void {
		parent::set_up();

		// __() and friends return the text untranslated; esc_html() and friends escape like WordPress.
		Functions\stubTranslationFunctions();
		Functions\stubEscapeFunctions();
	}

	/**
	 * Expect a WordPress function to be called: register() adds the shortcode.
	 */
	public function test_register_adds_the_shortcode(): void {
		$greeting = new Greeting();

		Functions\expect( 'add_shortcode' )
			->once()
			->with( Greeting::SHORTCODE, array( $greeting, 'render_shortcode' ) );

		$greeting->register();
	}

	/**
	 * Test a pure function with a data provider.
	 *
	 * @dataProvider data_message
	 *
	 * @param string $name     Name passed to message().
	 * @param string $expected Expected greeting.
	 */
	public function test_message( string $name, string $expected ): void {
		$this->assertSame( $expected, Greeting::message( $name ) );
	}

	/**
	 * Names and the greetings they produce.
	 *
	 * @return array<string, array{string, string}>
	 */
	public static function data_message(): array {
		return array(
			'a name'                 => array( 'Carlos', 'Hello, Carlos!' ),
			'spaces around the name' => array( '  Carlos ', 'Hello, Carlos!' ),
			'an empty name'          => array( '', 'Hello, World!' ),
			'only spaces'            => array( '   ', 'Hello, World!' ),
		);
	}

	/**
	 * Fake a WordPress function's behaviour: the shortcode's output is escaped.
	 */
	public function test_render_shortcode_escapes_the_name(): void {
		// A simplified shortcode_atts(): defaults, overridden by the attributes given.
		Functions\when( 'shortcode_atts' )->alias(
			static fn( array $pairs, $atts ): array => array_merge( $pairs, (array) $atts )
		);

		$html = ( new Greeting() )->render_shortcode( array( 'name' => '<b>Carlos</b>' ) );

		$this->assertSame( '<p class="my-plugin-greeting">Hello, &lt;b&gt;Carlos&lt;/b&gt;!</p>', $html );
	}
}
