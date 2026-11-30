import type { DataTableColumn } from '../types';
import { nextTick, shallowRef } from 'vue';
import { useStoredColumnPinning } from './useStoredColumnPinning';

interface Lead {
	phone: string;
	site: string;
	geo: string;
}

const storageKey = 'leads-table-pinned';

const columns: DataTableColumn<Lead>[] = [{ accessorKey: 'phone', pinned: true }, { accessorKey: 'site' }, { accessorKey: 'geo' }];

describe('useStoredColumnPinning', () => {
	beforeEach(() => {
		localStorage.clear();
	});

	it('should take the stored pins in their order', () => {
		localStorage.setItem(storageKey, JSON.stringify(['geo', 'site']));

		const columnPinning = useStoredColumnPinning(storageKey, columns);

		expect(columnPinning.value).toEqual(['geo', 'site']);
	});

	it('should store a pinned column', async () => {
		const columnPinning = useStoredColumnPinning(storageKey, columns);

		columnPinning.value = ['site'];
		await nextTick();

		expect(localStorage.getItem(storageKey)).toBe(JSON.stringify(['site']));
	});

	it('should forget a pin of a column the table no longer has or pins by itself', async () => {
		localStorage.setItem(storageKey, JSON.stringify(['phone', 'site', 'geo']));

		const shownColumns = shallowRef(columns);
		const columnPinning = useStoredColumnPinning(storageKey, shownColumns);

		shownColumns.value = columns.slice(0, 2);
		await nextTick();

		expect(columnPinning.value).toEqual(['site']);
	});

	it('should start without pins when the stored value is not a list', () => {
		localStorage.setItem(storageKey, JSON.stringify({ site: true }));

		const columnPinning = useStoredColumnPinning(storageKey, columns);

		expect(columnPinning.value).toEqual([]);
	});
});
