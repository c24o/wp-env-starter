/**
 * Playwright configuration: end-to-end tests for the whole site.
 *
 * Runs on the host against the Docker environment, which must be running:
 *   npm run test:e2e
 * Override the URL with WP_BASE_URL if needed.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseEnv } from 'node:util';
import { defineConfig, devices } from '@playwright/test';

const baseURL = process.env.WP_BASE_URL ?? 'http://localhost:8889';

/*
 * Log in as the local e2e administrator (created by docker/scripts/setup.sh).
 * @wordpress/e2e-test-utils-playwright reads WP_USERNAME and WP_PASSWORD; take
 * them from docker/.env unless they're already set. Only these two values are read.
 */
const dockerEnv = parseEnv( readFileSync( path.join( __dirname, 'docker/.env' ), 'utf8' ) );
process.env.WP_USERNAME ??= dockerEnv.E2E_ADMIN_USER;
process.env.WP_PASSWORD ??= dockerEnv.E2E_ADMIN_PASSWORD;
process.env.WP_BASE_URL ??= baseURL;

// Cookies of the logged-in session: saved by global-setup.ts, reused by every test.
// This is the default path of @wordpress/e2e-test-utils-playwright.
const STORAGE_STATE_PATH = path.join( __dirname, 'artifacts/storage-states/admin.json' );
process.env.STORAGE_STATE_PATH ??= STORAGE_STATE_PATH;

export default defineConfig( {
	testDir: './tests/e2e',
	outputDir: './test-results',

	// Runs once before all tests: logs in and saves the session cookies.
	globalSetup: './tests/e2e/global-setup.ts',

	// Tests share one WordPress database, so run them one at a time.
	fullyParallel: false,
	workers: 1,

	forbidOnly: !! process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: [ [ 'list' ], [ 'html', { open: 'never' } ] ],

	use: {
		baseURL,
		locale: 'en-US',
		// Start every test already logged in.
		storageState: process.env.STORAGE_STATE_PATH,
		trace: 'retain-on-failure',
		screenshot: 'only-on-failure',
	},

	projects: [
		{
			name: 'desktop',
			use: { ...devices[ 'Desktop Chrome' ] },
		},
		{
			// Front-end pages on a phone-sized screen.
			name: 'mobile',
			use: { ...devices[ 'Pixel 7' ] },
			// The block editor is a desktop tool: test it on desktop only.
			testIgnore: '**/editor/**',
		},
	],
} );
