import type { DataTableColumn } from '../types';
import { flexRender, useTable } from '@tanstack/vue-table';
import { expandColumn } from '../row-expansion/expandColumn';
import { selectColumn } from '../row-selection/selectColumn';
import { features } from './features';
import { toColumnDefs, toColumnPinning } from './toColumnDefs';

interface Person {
	id: string;
	name: string;
	age: number;
}

const people: Person[] = [
	{ id: 'ada', name: 'Ada', age: 36 },
	{ id: 'linus', name: 'Linus', age: 54 },
];

function buildTable(columns: DataTableColumn<Person>[]) {
	return useTable({ features, columns: toColumnDefs(columns), data: people });
}

function renderFirstRow(columns: DataTableColumn<Person>[]) {
	const [firstRow] = buildTable(columns).getRowModel().rows;

	return firstRow?.getVisibleCells().map(cell => flexRender(cell.column.columnDef.cell, cell.getContext()));
}

describe('toColumnDefs', () => {
	it('should read a value by key and name the column after it', () => {
		const table = buildTable([{ accessorKey: 'name', header: 'Name' }]);

		expect(table.getColumn('name')?.columnDef.header).toBe('Name');
		expect(renderFirstRow([{ accessorKey: 'name' }])).toEqual(['Ada']);
	});

	it('should let an explicit id win over the key', () => {
		const table = buildTable([{ id: 'fullName', accessorKey: 'name' }]);

		expect(table.getAllLeafColumns().map(column => column.id)).toEqual(['fullName']);
	});

	it('should read a value through a function', () => {
		expect(renderFirstRow([{ id: 'nextAge', accessorFn: person => person.age + 1 }])).toEqual(['37']);
	});

	it('should pass the row data and the value to the cell', () => {
		const cells = renderFirstRow([
			{ accessorKey: 'name', cell: ({ row, value }) => `${row.id}:${value}` },
			{ id: 'nextAge', accessorFn: person => person.age + 1, cell: ({ row, value }) => `${row.name}:${String(value)}` },
			{ id: 'actions', cell: ({ row, value }) => `${row.age}:${String(value)}` },
		]);

		expect(cells).toEqual(['ada:Ada', 'Ada:37', '36:undefined']);
	});

	it('should nest the columns of a group under its header', () => {
		const table = buildTable([
			{ accessorKey: 'id' },
			{ id: 'person', header: 'Person', columns: [{ accessorKey: 'name' }, { accessorKey: 'age' }] },
		]);

		const [groupRow, leafRow] = table.getHeaderGroups();

		expect(groupRow?.headers.map(header => [header.column.columnDef.header, header.colSpan])).toEqual([
			[undefined, 1],
			['Person', 2],
		]);
		expect(leafRow?.headers.map(header => header.column.id)).toEqual(['id', 'name', 'age']);
	});

	it('should let only the sortable columns sort', () => {
		const table = buildTable([
			{ accessorKey: 'name', sortable: true },
			{ accessorKey: 'age' },
			{ id: 'nextAge', accessorFn: person => person.age + 1, sortable: true },
		]);

		expect(table.getAllLeafColumns().map(column => [column.id, column.getCanSort()])).toEqual([
			['name', true],
			['age', false],
			['nextAge', true],
		]);
	});

	it('should name a column by its label and fall back to its header', () => {
		const table = buildTable([
			{ accessorKey: 'name', header: 'Name', label: 'Employee name' },
			{ accessorKey: 'age', header: 'Age' },
		]);

		expect(table.getAllLeafColumns().map(column => column.columnDef.meta?.label)).toEqual(['Employee name', 'Age']);
	});

	it('should let a column opt out of hiding', () => {
		const table = buildTable([{ accessorKey: 'name', hideable: false }, { accessorKey: 'age' }]);

		expect(table.getAllLeafColumns().map(column => [column.id, column.getCanHide()])).toEqual([
			['name', false],
			['age', true],
		]);
	});

	it('should pin the pinned leaf columns to the start by their ids, inside groups too', () => {
		expect(toColumnPinning([
			{ accessorKey: 'name', pinned: true },
			{ id: 'details', columns: [{ id: 'years', accessorKey: 'age', pinned: true }, { accessorKey: 'id' }] },
		])).toEqual({ start: ['name', 'years'], end: [] });
	});

	it('should pin the select and expand columns that stand before a pinned column', () => {
		expect(toColumnPinning([
			selectColumn(),
			expandColumn(),
			{ accessorKey: 'name', pinned: true },
			{ accessorKey: 'age' },
		])).toEqual({ start: ['select', 'expand', 'name'], end: [] });
	});

	it('should pin the columns pinned by the user after the pinned ones, in the order they were pinned', () => {
		expect(toColumnPinning([
			{ accessorKey: 'name', pinned: true },
			{ accessorKey: 'age' },
			{ accessorKey: 'id' },
		], ['id', 'age'])).toEqual({ start: ['name', 'id', 'age'], end: [] });
	});

	it('should pin the select column before a column pinned by the user', () => {
		expect(toColumnPinning([selectColumn(), { accessorKey: 'name' }, { accessorKey: 'age' }], ['age']))
			.toEqual({ start: ['select', 'age'], end: [] });
	});

	it('should skip user pins of columns the table no longer has, of pinned columns and of the select column', () => {
		expect(toColumnPinning([selectColumn(), { accessorKey: 'name', pinned: true }], ['geo', 'name', 'select']))
			.toEqual({ start: ['select', 'name'], end: [] });
	});

	it('should leave the select and expand columns unpinned without a pinned column after them', () => {
		expect(toColumnPinning([selectColumn(), { accessorKey: 'name' }])).toEqual({ start: [], end: [] });
		expect(toColumnPinning([{ accessorKey: 'name', pinned: true }, expandColumn()])).toEqual({ start: ['name'], end: [] });
	});

	it('should keep the select column from sorting and hiding', () => {
		const column = buildTable([selectColumn(), { accessorKey: 'name' }]).getColumn('select');

		expect(column?.getCanSort()).toBe(false);
		expect(column?.getCanHide()).toBe(false);
	});

	it('should keep the expand column from sorting and hiding', () => {
		const column = buildTable([expandColumn(), { accessorKey: 'name' }]).getColumn('expand');

		expect(column?.getCanSort()).toBe(false);
		expect(column?.getCanHide()).toBe(false);
	});

	it('should never resize the select and expand columns', () => {
		const table = buildTable([selectColumn(), expandColumn(), { accessorKey: 'name' }]);

		expect(table.getColumn('select')?.getCanResize()).toBe(false);
		expect(table.getColumn('expand')?.getCanResize()).toBe(false);
		expect(table.getColumn('name')?.getCanResize()).toBe(true);
	});

	it('should let a column opt out of resizing', () => {
		const table = buildTable([{ accessorKey: 'name', resizable: false }]);

		expect(table.getColumn('name')?.getCanResize()).toBe(false);
	});

	it('should take the column size and its limits', () => {
		const table = buildTable([
			{ accessorKey: 'name', size: 128 },
			{ accessorKey: 'age', size: 40 },
			{ id: 'note', minSize: 100, maxSize: 200 },
		]);

		expect(table.getColumn('name')?.getSize()).toBe(128);
		expect(table.getColumn('name')?.columnDef.minSize).toBe(64);
		expect(table.getColumn('age')?.columnDef.minSize).toBe(40);
		expect(table.getColumn('note')?.columnDef).toMatchObject({ minSize: 100, maxSize: 200 });
	});

	it('should keep the column classes for the renderer', () => {
		const table = buildTable([
			{ accessorKey: 'age', class: 'text-right', headerClass: 'w-20' },
			{ id: 'person', headerClass: 'text-center', columns: [{ accessorKey: 'name' }] },
		]);

		expect(table.getColumn('age')?.columnDef.meta).toEqual({ class: 'text-right', headerClass: 'w-20', sized: false });
		expect(table.getColumn('person')?.columnDef.meta).toEqual({ headerClass: 'text-center' });
	});
});
