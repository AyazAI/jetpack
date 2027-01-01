import { expect, jest, test } from '@jest/globals';

const merged = { state: {}, actions: {}, callbacks: {} };
let context;

await jest.unstable_mockModule( '@wordpress/interactivity', () => ( {
	store: ( namespace, config ) => {
		for ( const key of Object.keys( merged ) ) {
			Object.defineProperties(
				merged[ key ],
				Object.getOwnPropertyDescriptors( config?.[ key ] ?? {} )
			);
		}
		return merged;
	},
	getContext: () => context,
	getConfig: () => ( { error_types: {} } ),
	getElement: () => ( { ref: null } ),
	withSyncEvent: callback => callback,
} ) );
// Imports an SVG via `?raw`, which jest has no transform for.
await jest.unstable_mockModule(
	'../../../../src/modules/form/field-type-icons-view.js',
	() => ( {} )
);

await import( '../../../../src/modules/form/view.js' );
await import( '../../../../src/modules/slider-field/view.js' );

test( 'moving the slider shows a field that depends on its value', () => {
	context = {
		formHash: 'a',
		fieldId: 'guests',
		fieldType: 'slider',
		fieldValue: '0',
		fields: {},
		conditionalLogic: {
			types: { guests: 'slider', group: 'text' },
			logic: {
				group: {
					enabled: true,
					action: 'show',
					groups: [ { rules: [ { field: 'guests', operator: 'greater_than', value: '20' } ] } ],
				},
			},
		},
	};
	merged.callbacks.initializeField();
	const isGroupHidden = () => {
		const sliderContext = context;
		context = { ...sliderContext, fieldId: 'group' };
		const hidden = merged.state.isFieldHidden;
		context = sliderContext;
		return hidden;
	};
	expect( isGroupHidden() ).toBe( true );

	merged.actions.onSliderChange( { target: { value: '50' } } );

	expect( context.fieldValue ).toBe( '50' );
	expect( isGroupHidden() ).toBe( false );
} );
