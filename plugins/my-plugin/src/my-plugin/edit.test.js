/**
 * Reference unit test for a React component: the block in the editor.
 */
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import Edit from './edit';

describe( 'Edit', () => {
	it( 'shows the block’s placeholder text', () => {
		render( <Edit /> );

		expect(
			screen.getByText( 'My Plugin – hello from the editor!' )
		).toBeInTheDocument();
	} );
} );
