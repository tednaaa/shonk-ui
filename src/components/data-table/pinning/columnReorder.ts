import type { Column } from '@tanstack/vue-table';
import type { ComponentPublicInstance, MaybeRefOrGetter, Ref } from 'vue';
import type { KitFeatures, KitTable } from '../core/features';
import { unrefElement } from '@vueuse/core';
import { createContext } from 'reka-ui';
import { computed, nextTick, ref, toValue } from 'vue';

type DropSide = 'start' | 'end';

const [injectColumnReorder, provideColumnReorder] = createContext<{
	draggedColumnId: Ref<string | undefined>;
	move: (columnId: string, targetId: string, side: DropSide) => void;
	neighbourId: (columnId: string, step: -1 | 1) => string | undefined;
}>('DataTable');

export function useColumnReorder<TData extends object>(table: MaybeRefOrGetter<KitTable<TData>>) {
	const draggedColumnId = ref<string>();

	function move(columnId: string, targetId: string, side: DropSide) {
		toValue(table).setColumnPinning((old) => {
			const start = old.start.filter(id => id !== columnId);
			const index = start.indexOf(targetId) + (side === 'end' ? 1 : 0);

			return { ...old, start: [...start.slice(0, index), columnId, ...start.slice(index)] };
		});
	}

	function neighbourId(columnId: string, step: -1 | 1) {
		const ids = toValue(table).getStartVisibleLeafColumns().filter(column => column.getCanPin()).map(column => column.id);
		const index = ids.indexOf(columnId);

		return index < 0 ? undefined : ids[index + step];
	}

	provideColumnReorder({ draggedColumnId, move, neighbourId });
}

export function useReorderableHeadCell<TData extends object>(
	column: MaybeRefOrGetter<Column<KitFeatures, TData, unknown>>,
	cell: MaybeRefOrGetter<ComponentPublicInstance | null>,
) {
	const { draggedColumnId, move, neighbourId } = injectColumnReorder();

	const dropSide = ref<DropSide>();

	const reorderable = computed(() => {
		const headerColumn = toValue(column);

		return headerColumn.columns.length === 0 && headerColumn.getCanPin() && headerColumn.getIsPinned() === 'start';
	});

	function isRightToLeft(element: Element) {
		return getComputedStyle(element).direction === 'rtl';
	}

	function handleDragStart(event: DragEvent) {
		draggedColumnId.value = toValue(column).id;
		event.dataTransfer?.setData('text/plain', toValue(column).id);

		if (event.dataTransfer)
			event.dataTransfer.effectAllowed = 'move';
	}

	function handleDragOver(event: DragEvent) {
		const element = unrefElement(toValue(cell));
		const dragged = draggedColumnId.value;

		if (!reorderable.value || !element || dragged === undefined || dragged === toValue(column).id)
			return;

		event.preventDefault();
		const { left, width } = element.getBoundingClientRect();
		const leftHalf = event.clientX < left + width / 2;

		dropSide.value = leftHalf !== isRightToLeft(element) ? 'start' : 'end';
	}

	function handleDragLeave() {
		dropSide.value = undefined;
	}

	function handleDrop(event: DragEvent) {
		const dragged = draggedColumnId.value;
		const side = dropSide.value;

		dropSide.value = undefined;

		if (dragged === undefined || side === undefined)
			return;

		event.preventDefault();
		move(dragged, toValue(column).id, side);
	}

	function handleDragEnd() {
		draggedColumnId.value = undefined;
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (!reorderable.value || !event.altKey || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'))
			return;

		const element = unrefElement(toValue(cell));
		const towardsStart = (event.key === 'ArrowLeft') !== (element !== undefined && element !== null && isRightToLeft(element));
		const columnId = toValue(column).id;
		const targetId = neighbourId(columnId, towardsStart ? -1 : 1);

		event.preventDefault();

		if (targetId === undefined)
			return;

		const focused = document.activeElement;

		move(columnId, targetId, towardsStart ? 'start' : 'end');
		void nextTick(() => {
			if (focused instanceof HTMLElement && document.activeElement !== focused)
				focused.focus();
		});
	}

	const reorderAttrs = computed(() => reorderable.value
		? {
				'draggable': 'true' as const,
				'aria-keyshortcuts': 'Alt+ArrowLeft Alt+ArrowRight',
				'onDragstart': handleDragStart,
				'onDragover': handleDragOver,
				'onDragleave': handleDragLeave,
				'onDrop': handleDrop,
				'onDragend': handleDragEnd,
				'onKeydown': handleKeyDown,
			}
		: {});

	return { dropSide, reorderAttrs };
}
