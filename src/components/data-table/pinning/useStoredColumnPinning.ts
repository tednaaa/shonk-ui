import type { MaybeRefOrGetter, Ref } from 'vue';
import type { DataTableColumn, DataTableColumnPinningState } from '../types';
import { useLocalStorage } from '@vueuse/core';
import { toValue, watch } from 'vue';
import { pinnableColumnIds } from '../core/toColumnDefs';

export function useStoredColumnPinning<TData extends object>(
	storageKey: string,
	columns: MaybeRefOrGetter<readonly DataTableColumn<TData>[]>,
): Ref<DataTableColumnPinningState> {
	const columnPinning = useLocalStorage<DataTableColumnPinningState>(storageKey, []);

	watch(() => pinnableColumnIds(toValue(columns)), (ids) => {
		const stored: unknown = columnPinning.value;

		columnPinning.value = Array.isArray(stored) ? stored.filter(id => ids.includes(id)) : [];
	}, { immediate: true });

	return columnPinning;
}
