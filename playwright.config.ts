/**
 * Playwright configuration: end-to-end tests in a real browser, against the
 * wp-env test instance (http://localhost:8889, user `admin`, password `password`).
 *
 *   npm run test:e2e       starts the test instance if needed, then runs the tests
 *   npm run test:e2e:ui    Playwright's interactive UI
 *
 * Tests are `*.spec.ts` files in:
 *   - plugins/<plugin>/tests/e2e/ and themes/<theme>/tests/e2e/: tests of that plugin or theme;
 *   - tests/e2e/: tests of the whole site.
 *
 * Extends the configuration of `@wordpress/scripts`: one worker (tests share
 * the site's database), a global setup that logs in once and saves the session
 * in artifacts/, traces and screenshots of failed tests.
 */
import { defineConfig } from '@playwright/test';
import wordpressConfig from '@wordpress/scripts/config/playwright.config.js';

export default defineConfig( {
	...wordpressConfig,

	testDir: '.',
	testMatch: [
		'tests/e2e/**/*.spec.ts',
		'plugins/*/tests/e2e/**/*.spec.ts',
		'themes/*/tests/e2e/**/*.spec.ts',
	],

	// The list in the terminal (annotations on GitHub), plus an HTML report in playwright-report/.
	reporter: [
		process.env.CI ? [ 'github' ] : [ 'list' ],
		[ 'html', { open: 'never' } ],
	],

	// Start the test instance when it isn't running yet.
	webServer: {
		...wordpressConfig.webServer,
		command: 'npm run env:test:start',
		timeout: 300_000,
	},
} );
