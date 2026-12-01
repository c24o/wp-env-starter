/**
 * Reference end-to-end test of the whole site: it works, without PHP errors.
 */
import { test, expect } from '@wordpress/e2e-test-utils-playwright';

test.describe( 'Site', () => {
	test( 'the front page loads without PHP errors', async ( { page } ) => {
		const response = await page.goto( '/' );

		expect( response?.ok() ).toBe( true );
		await expect( page.locator( 'body' ) ).not.toContainText(
			/(Fatal error|Warning|Notice|Deprecated):/
		);
	} );

	test( 'the dashboard loads for the administrator', async ( {
		admin,
		page,
	} ) => {
		await admin.visitAdminPage( '/' );

		await expect(
			page.getByRole( 'heading', { name: 'Dashboard', level: 1 } )
		).toBeVisible();
	} );
} );
