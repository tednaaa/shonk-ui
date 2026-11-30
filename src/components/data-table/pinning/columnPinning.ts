import type { Column } from '@tanstack/vue-table';
import type { MaybeComputedElementRef } from '@vueuse/core';
import type { ComponentPublicInstance, MaybeRefOrGetter, StyleValue } from 'vue';
import type { KitFeatures, KitTable } from '../core/features';
import { useElementSize } from '@vueuse/core';
import { createContext } from 'reka-ui';
import { computed, ref, toValue, watch } from 'vue';

interface PinnedCellAttrs {
	'data-pinned': '';
	'data-pinned-edge': '' | undefined;
	'style': StyleValue;
}

export const [injectDataTableColumnPinning, provideDataTableColumnPinning] = createContext<{
	pinnedCellAttrs: (columnIds: readonly string[]) => PinnedCellAttrs | undefined;
	setColumnWidth: (columnId: string, width: number) => void;
}>('DataTable');

const userPinnedShareOfTableWidth = 0.5;

export function useColumnPinning<TData extends object>(
	table: MaybeRefOrGetter<KitTable<TData>>,
	fixedColumnWidth: (columnId: string) => number | undefined,
	tableContainer: MaybeComputedElementRef,
) {
	const columnWidths = ref<Record<string, number>>({});

	const { width: tableWidth } = useElementSize(tableContainer, undefined, { box: 'border-box' });

	const startOffsets = computed(() => {
		const offsets = new Map<string, number>();
		const maxOffset = tableWidth.value > 0 ? tableWidth.value * userPinnedShareOfTableWidth : Infinity;
		let offset = 0;

		for (const column of toValue(table).getStartVisibleLeafColumns()) {
			const width = fixedColumnWidth(column.id) ?? columnWidths.value[column.id] ?? 0;

			if (column.getCanPin() && offset + width > maxOffset)
				break;

			offsets.set(column.id, offset);
			offset += width;
		}

		return offsets;
	});

	const lastStickyColumnId = computed(() => [...startOffsets.value.keys()].at(-1));

	function pinnedCellAttrs(columnIds: readonly string[]): PinnedCellAttrs | undefined {
		const [firstColumnId] = columnIds;
		const offset = firstColumnId === undefined ? undefined : startOffsets.value.get(firstColumnId);

		if (offset === undefined || !columnIds.every(columnId => startOffsets.value.has(columnId)))
			return undefined;

		return {
			'data-pinned': '',
			'data-pinned-edge': columnIds.at(-1) === lastStickyColumnId.value ? '' : undefined,
			'style': { insetInlineStart: `${offset}px` },
		};
	}

	function setColumnWidth(columnId: string, width: number) {
		columnWidths.value[columnId] = width;
	}

	provideDataTableColumnPinning({ pinnedCellAttrs, setColumnWidth });
}

export function usePinnedColumnWidth<TData extends object>(
	column: MaybeRefOrGetter<Column<KitFeatures, TData, unknown>>,
	cell: MaybeRefOrGetter<ComponentPublicInstance | null>,
) {
	const { setColumnWidth } = injectDataTableColumnPinning();

	const pinnedColumnId = computed(() => {
		const headerColumn = toValue(column);

		return headerColumn.getIsPinned() === 'start' ? headerColumn.id : undefined;
	});

	const { width } = useElementSize(() => pinnedColumnId.value === undefined ? undefined : toValue(cell), undefined, { box: 'border-box' });

	watch([pinnedColumnId, width], ([columnId, columnWidth]) => {
		if (columnId)
			setColumnWidth(columnId, columnWidth);
	}, { immediate: true });
}
