import type { DataTableColumn, DataTableColumnVisibilityState } from '../types';
import { DOMWrapper, enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { defineComponent, ref } from 'vue';
import { useDataTable } from '../core/useDataTable';
import DataTable from '../DataTable.vue';
import { selectColumn } from '../row-selection/selectColumn';
import DataTableColumnToggle from './DataTableColumnToggle.vue';

interface Employee {
	id: string;
	name: string;
	age: number;
	city: string;
	phone: string;
}

const employees: Employee[] = [{ id: 'ada', name: 'Ada', age: 36, city: 'London', phone: '+44 20 0000' }];

const columns: DataTableColumn<Employee>[] = [
	selectColumn(),
	{ accessorKey: 'name', header: 'Name', hideable: false },
	{ accessorKey: 'age', header: 'Age' },
	{ accessorKey: 'city', header: 'City', label: 'City of residence' },
	{ accessorKey: 'phone', header: 'Phone' },
];

enableAutoUnmount(afterEach);

function mountToggle(
	visibility: DataTableColumnVisibilityState = {},
	toggle = '<DataTableColumnToggle v-model:open="open" :table="table" />',
	{ pinnable = false, tableColumns = columns }: { pinnable?: boolean; tableColumns?: DataTableColumn<Employee>[] } = {},
) {
	const columnVisibility = ref(visibility);
	const columnPinning = ref<string[]>([]);
	const open = ref(false);

	const Host = defineComponent({
		components: { DataTable, DataTableColumnToggle },
		setup() {
			return {
				table: useDataTable({ data: employees, columns: tableColumns, getRowId: employee => employee.id, columnVisibility, pinnable, columnPinning }),
				open,
			};
		},
		template: `
      <div>
        ${toggle}
        <DataTable :table="table" />
      </div>
    `,
	});

	const wrapper = mount(Host, { attachTo: document.body });

	return { wrapper, columnVisibility, columnPinning, open };
}

type Wrapper = ReturnType<typeof mountToggle>['wrapper'];

const body = new DOMWrapper(document.body);

async function openToggle(wrapper: Wrapper) {
	await wrapper.getElementByText('button', 'Columns').trigger('click');
	await flushPromises();
}

function fields() {
	return body.findAll('[data-slot="command-item"]');
}

function fieldLabels() {
	return fields().map(field => field.text());
}

function field(label: string) {
	return body.getElementByText('[data-slot="command-item"]', label);
}

function pinButton(label: string) {
	return field(label).get(`button[aria-label="Pin column ${label}"]`);
}

function headers(wrapper: Wrapper) {
	return wrapper.findAll('th').map(header => header.text());
}

function hideAllButton() {
	return body.getElementByText('[data-slot="popover-content"] button', 'Hide all');
}

function showAllButton() {
	return body.getElementByText('[data-slot="popover-content"] button', 'Show all');
}

describe('dataTableColumnToggle', () => {
	it('should open from its button and report the open state', async () => {
		const { wrapper, open } = mountToggle();

		await openToggle(wrapper);

		expect(open.value).toBe(true);
		expect(body.get('[data-slot="command-input"]').attributes('placeholder')).toBe('Find a column…');
	});

	it('should open when the open state is set from outside', async () => {
		const { open } = mountToggle();

		open.value = true;
		await flushPromises();

		expect(fields()).not.toHaveLength(0);
	});

	it('should open from a trigger passed in the slot', async () => {
		const { wrapper } = mountToggle({}, `
      <DataTableColumnToggle :table="table">
        <template #trigger><button type="button">Configure columns</button></template>
      </DataTableColumnToggle>
    `);

		expect(wrapper.findElementByText('button', 'Columns')).toBeUndefined();

		await wrapper.getElementByText('button', 'Configure columns').trigger('click');
		await flushPromises();

		expect(fields()).not.toHaveLength(0);
	});

	it('should list the hideable columns by label and leave out the select column and the columns that cannot be hidden', async () => {
		const { wrapper } = mountToggle();

		await openToggle(wrapper);

		expect(fieldLabels()).toEqual(['Age', 'City of residence', 'Phone']);
	});

	it('should hide and show a column as soon as its field is clicked', async () => {
		const { wrapper, columnVisibility } = mountToggle();

		await openToggle(wrapper);
		await field('Age').trigger('click');

		expect(headers(wrapper)).not.toContain('Age');
		expect(columnVisibility.value).toMatchObject({ age: false, city: true, phone: true });
		expect(field('Age').attributes('aria-selected')).toBe('false');
		expect(field('Age').get('[data-slot="checkbox"]').attributes('data-state')).toBe('unchecked');

		await field('Age').trigger('click');

		expect(headers(wrapper)).toContain('Age');
		expect(columnVisibility.value).toMatchObject({ age: true });
	});

	it('should leave the visibility of the columns it does not list as the page set it', async () => {
		const { wrapper, columnVisibility } = mountToggle({ name: false });

		await openToggle(wrapper);
		await field('Age').trigger('click');

		expect(columnVisibility.value).toMatchObject({ name: false, age: false });
		expect(headers(wrapper)).not.toContain('Name');
	});

	it('should keep only the fields matching the search and keep the search after a click', async () => {
		const { wrapper, columnVisibility } = mountToggle();

		await openToggle(wrapper);
		await body.get('[data-slot="command-input"]').setValue('pho');

		expect(fieldLabels()).toEqual(['Phone']);

		await field('Phone').trigger('click');

		expect(columnVisibility.value).toMatchObject({ phone: false });
		expect(fieldLabels()).toEqual(['Phone']);
	});

	it('should say when no field matches the search', async () => {
		const { wrapper } = mountToggle();

		await openToggle(wrapper);
		await body.get('[data-slot="command-input"]').setValue('email');

		expect(fields()).toHaveLength(0);
		expect(body.get('[data-slot="command-empty"]').text()).toBe('No columns found');
	});

	it('should count the visible fields and show every hidden one at once', async () => {
		const { wrapper, columnVisibility } = mountToggle({ age: false, phone: false });

		await openToggle(wrapper);

		expect(body.get('[data-slot="popover-content"]').text()).toContain('1 of 3');

		await showAllButton().trigger('click');

		expect(headers(wrapper)).toEqual(expect.arrayContaining(['Age', 'City', 'Phone']));
		expect(columnVisibility.value).toMatchObject({ age: true, city: true, phone: true });
		expect(body.get('[data-slot="popover-content"]').text()).toContain('3 of 3');
	});

	it('should hide every field but the first at once when all of them are visible', async () => {
		const { wrapper, columnVisibility } = mountToggle();

		await openToggle(wrapper);
		await hideAllButton().trigger('click');

		expect(headers(wrapper)).toContain('Age');
		expect(headers(wrapper)).not.toContain('Phone');
		expect(columnVisibility.value).toMatchObject({ age: true, city: false, phone: false });
		expect(body.get('[data-slot="popover-content"]').text()).toContain('1 of 3');
		expect(showAllButton().exists()).toBe(true);
	});

	it('should keep the last visible field from being hidden', async () => {
		const { wrapper, columnVisibility } = mountToggle({ age: false, city: false });

		await openToggle(wrapper);

		expect(field('Phone').attributes('data-disabled')).toBeDefined();

		await field('Phone').trigger('click');

		expect(headers(wrapper)).toContain('Phone');

		await field('Age').trigger('click');

		expect(columnVisibility.value).toMatchObject({ age: true, phone: true });
		expect(field('Phone').attributes('data-disabled')).toBeUndefined();
	});

	describe('pinnable', () => {
		it('should pin a column from its field without hiding it and move it to the top', async () => {
			const { wrapper, columnVisibility, columnPinning } = mountToggle({}, undefined, { pinnable: true });

			await openToggle(wrapper);
			await pinButton('Phone').trigger('click');

			expect(columnPinning.value).toEqual(['phone']);
			expect(columnVisibility.value).not.toMatchObject({ phone: false });
			expect(pinButton('Phone').attributes('aria-pressed')).toBe('true');
			expect(fieldLabels()).toEqual(['Phone', 'Age', 'City of residence']);

			await pinButton('Phone').trigger('click');

			expect(columnPinning.value).toEqual([]);
			expect(fieldLabels()).toEqual(['Age', 'City of residence', 'Phone']);
		});

		it('should keep the list scrolled where it was when a column gets pinned', async () => {
			const { wrapper } = mountToggle({}, undefined, { pinnable: true });

			await openToggle(wrapper);
			vi.mocked(Element.prototype.scrollIntoView).mockClear();
			await pinButton('Phone').trigger('click');
			await flushPromises();

			expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
		});

		it('should show a hidden column when it gets pinned', async () => {
			const { wrapper, columnVisibility, columnPinning } = mountToggle({ age: false }, undefined, { pinnable: true });

			await openToggle(wrapper);
			await pinButton('Age').trigger('click');

			expect(columnPinning.value).toEqual(['age']);
			expect(columnVisibility.value).toMatchObject({ age: true });
			expect(headers(wrapper)).toContain('Age');
		});

		it('should list a column pinned in its definition first with a pin that cannot be undone', async () => {
			const { wrapper } = mountToggle({}, undefined, {
				pinnable: true,
				tableColumns: columns.map(column => ('accessorKey' in column && column.accessorKey === 'phone' ? { ...column, pinned: true } : column)),
			});

			await openToggle(wrapper);

			expect(fieldLabels()).toEqual(['Phone', 'Age', 'City of residence']);
			expect(pinButton('Phone').attributes('aria-pressed')).toBe('true');
			expect(pinButton('Phone').attributes('disabled')).toBeDefined();
		});

		it('should offer no pin in the fields of a table that is not pinnable', async () => {
			const { wrapper } = mountToggle();

			await openToggle(wrapper);

			expect(field('Age').find('button[aria-label="Pin column Age"]').exists()).toBe(false);
		});
	});
});
