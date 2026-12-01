/**
 * Reference unit test for TypeScript code: a pure function.
 */
import { describe, expect, it } from '@jest/globals';

import { greetingMessage } from './greeting-message';

describe( 'greetingMessage', () => {
	it.each( [
		[ 'Carlos', 'Hello, Carlos!' ],
		[ '  Carlos ', 'Hello, Carlos!' ],
		[ '', 'Hello, World!' ],
		[ '   ', 'Hello, World!' ],
	] )( 'greets %j', ( name, expected ) => {
		expect( greetingMessage( name ) ).toBe( expected );
	} );
} );
