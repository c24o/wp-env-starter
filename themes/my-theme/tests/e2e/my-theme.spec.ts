/**
 * Reference end-to-end test of a theme: its templates and styles on the front end.
 */
import { test, expect } from '@wordpress/e2e-test-utils-playwright';

test.describe( 'My Theme', () => {
	test( 'the front page uses the theme’s header and styles', async ( {
		page,
	} ) => {
		await page.goto( '/' );

		// The header template part, with the site title.
		await expect(
			page.locator( 'header .wp-block-site-title' )
		).toBeVisible();

		// The styles built by `npm run build`.
		await expect( page.locator( 'link#my-theme-css' ) ).toHaveAttribute(
			'href',
			/my-theme\/build\/style-index\.css/
		);
	} );
} );
