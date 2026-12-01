/**
 * Reference end-to-end tests of a plugin: its block in the editor, and its
 * shortcode on the front end.
 */
import { test, expect } from '@wordpress/e2e-test-utils-playwright';

test.describe( 'My Plugin', () => {
	// Tests share the test site's database: remove what they create.
	test.afterAll( async ( { requestUtils } ) => {
		await requestUtils.deleteAllPosts();
	} );

	test( 'its block can be added in the editor and shows on the front end', async ( {
		admin,
		editor,
		page,
	} ) => {
		await admin.createNewPost( { title: 'Block test' } );
		await editor.insertBlock( { name: 'create-block/my-plugin' } );

		await expect(
			editor.canvas.getByText( 'My Plugin – hello from the editor!' )
		).toBeVisible();

		const postId = await editor.publishPost();
		await page.goto( `/?p=${ postId }` );

		await expect(
			page.getByText( 'My Plugin – hello from the saved content!' )
		).toBeVisible();
	} );

	test( 'its shortcode greets on the front end', async ( {
		requestUtils,
		page,
	} ) => {
		const post = await requestUtils.createPost( {
			title: 'Shortcode test',
			content: '[my_plugin_greeting name="Carlos"]',
			status: 'publish',
			// Required by the helper's types; it's what WordPress would use anyway.
			date_gmt: new Date().toISOString(),
		} );

		await page.goto( post.link );

		await expect( page.getByText( 'Hello, Carlos!' ) ).toBeVisible();
	} );
} );
