/**
 * Greeting message, for scripts that run in the browser.
 *
 * Reference TypeScript module: the same greeting as My_Plugin\Greeting::message()
 * in PHP. Import it from a script that needs it; wp-scripts compiles TypeScript.
 */
import { __, sprintf } from '@wordpress/i18n';

/**
 * Returns the greeting for a name, or for "World" when the name is empty.
 *
 * @param name Name of the person to greet.
 * @return The translated greeting, not escaped.
 */
export function greetingMessage( name: string ): string {
	const trimmed = name.trim();

	return sprintf(
		/* translators: %s: Name of the person to greet. */
		__( 'Hello, %s!', 'my-plugin' ),
		trimmed || __( 'World', 'my-plugin' )
	);
}
