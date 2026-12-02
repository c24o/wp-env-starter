/**
 * Runs before every unit test file (see vitest.config.mjs).
 */
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Remove what each test rendered. Vitest doesn't do it on its own when, as
// here, its globals are off.
afterEach( cleanup );
