import type { CellContext, ColumnDef, ColumnPinningState } from '@tanstack/vue-table';
import type { VNodeChild } from 'vue';
import type {
	DataTableAccessorFnColumn,
	DataTableAccessorKeyColumn,
	DataTableColumn,
	DataTableDisplayColumn,
	DataTableExpandColumn,
	DataTableExportValue,
	DataTableFooterContext,
	DataTableGroupColumn,
	DataTableSelectColumn,
	DataTableSpanRowsContext,
} from '../types';
import type { KitFeatures } from './features';
import { h } from 'vue';
import { cn } from '@/utils';
import { getDisplayedRows } from '../pinning/rowPinning';
import DataTableExpandAllRowsButton from '../row-expansion/DataTableExpandAllRowsButton.vue';
import DataTableExpandRowButton from '../row-expansion/DataTableExpandRowButton.vue';
import DataTableSelectPageRowsCheckbox from '../row-selection/DataTableSelectPageRowsCheckbox.vue';
import DataTableSelectRowCheckbox from '../row-selection/DataTableSelectRowCheckbox.vue';

type KitColumnDef<TData extends object> = ColumnDef<KitFeatures, TData>;

type KitCellRender<TData extends object> = (context: CellContext<KitFeatures, TData>) => VNodeChild;

type DataTableColumnFooter<TData> = string | ((context: DataTableFooterContext<TData>) => VNodeChild);

const defaultMinSize = 64;

export type DataTableExportValues<TData> = Map<string, (row: TData) => DataTableExportValue>;

type AnyDataTableColumn<TData>
	= | DataTableAccessorKeyColumn<TData, keyof TData & string>
		| DataTableAccessorFnColumn<TData>
		| DataTableDisplayColumn<TData>
		| DataTableGroupColumn<TData>
		| DataTableSelectColumn
		| DataTableExpandColumn;

export function toColumnDefs<TData extends object>(columns: readonly DataTableColumn<TData>[]): KitColumnDef<TData>[] {
	return columns.map(toColumnDef);
}

function toColumnDef<TData extends object>(column: AnyDataTableColumn<TData>): KitColumnDef<TData> {
	if (column.kind === 'select') {
		return {
			id: column.id,
			enableHiding: false,
			enableResizing: false,
			enablePinning: false,
			minSize: 0,
			meta: { class: 'not-data-pinned:relative w-px', headerClass: 'not-data-pinned:relative w-px', card: 'select' },
			header: ({ table }) => h(DataTableSelectPageRowsCheckbox<TData>, { table }),
			cell: ({ row }) => h(DataTableSelectRowCheckbox<TData>, { row }),
		};
	}

	if (column.kind === 'expand') {
		return {
			id: column.id,
			enableHiding: false,
			enableResizing: false,
			enablePinning: false,
			minSize: 0,
			meta: { class: 'w-px', headerClass: 'w-px', card: 'expand' },
			header: ({ table }) => h(DataTableExpandAllRowsButton<TData>, { table }),
			cell: ({ row }) => h(DataTableExpandRowButton<TData>, { row }),
		};
	}

	if (column.columns) {
		return {
			id: column.id,
			header: column.header,
			meta: { headerClass: column.headerClass },
			columns: toColumnDefs(column.columns),
		};
	}

	const resizable = column.resizable ?? true;

	const base = {
		header: column.header,
		footer: footerDef<TData>(column.footer),
		enableSorting: column.sortable ?? false,
		sortDescFirst: column.sortDescFirst,
		enableHiding: column.hideable ?? true,
		enableResizing: resizable,
		enablePinning: !column.pinned,
		size: column.size,
		minSize: column.minSize ?? (resizable ? Math.min(defaultMinSize, column.size ?? defaultMinSize) : 0),
		maxSize: column.maxSize,
		meta: {
			label: column.label ?? column.header,
			class: column.align === 'end' ? cn('text-end', column.class) : column.class,
			headerClass: column.align === 'end' ? cn('text-end', column.headerClass) : column.headerClass,
			sized: column.size !== undefined,
			align: column.align,
			card: column.card,
		},
	};

	if (isAccessorKeyColumn(column)) {
		const { accessorKey, cell } = column;

		return {
			...base,
			id: columnId(column),
			accessorKey,
			...spanRowsDef<TData, TData[typeof accessorKey]>(column.spanRows, row => row[accessorKey]),
			...cellDef<TData>(cell && (({ row }) => cell({ row: row.original, value: row.original[accessorKey] }))),
		};
	}

	const { accessorFn, cell } = column;

	if (accessorFn) {
		return {
			...base,
			id: column.id,
			accessorFn,
			...spanRowsDef<TData, unknown>(column.spanRows, accessorFn),
			...cellDef<TData>(cell && (({ row, getValue }) => cell({ row: row.original, value: getValue() }))),
		};
	}

	return {
		...base,
		id: column.id,
		...cellDef<TData>(cell && (({ row }) => cell({ row: row.original, value: undefined }))),
	};
}

function spanRowsDef<TData extends object, TValue>(
	spanRows: boolean | ((context: DataTableSpanRowsContext<TData, TValue>) => boolean) | undefined,
	value: (row: TData) => TValue,
): Pick<KitColumnDef<TData>, 'spanRows'> {
	if (spanRows === undefined)
		return {};

	if (typeof spanRows !== 'function')
		return { spanRows };

	return {
		spanRows: ({ row, anchorRow }) => spanRows({
			row: row.original,
			value: value(row.original),
			anchorRow: anchorRow.original,
			anchorValue: value(anchorRow.original),
		}),
	};
}

function cellDef<TData extends object>(render: KitCellRender<TData> | undefined): Pick<KitColumnDef<TData>, 'cell'> {
	return render ? { cell: render } : {};
}

function isAccessorKeyColumn<TData>(column: AnyDataTableColumn<TData>): column is DataTableAccessorKeyColumn<TData, keyof TData & string> {
	return column.accessorKey !== undefined;
}

export function toColumnPinning<TData extends object>(
	columns: readonly DataTableColumn<TData>[],
	pinnedByUser: readonly string[] = [],
): ColumnPinningState {
	const pinnableIds = pinnableColumnIds(columns);
	const userPinnedIds = pinnedByUser.filter(id => pinnableIds.includes(id));

	return { start: [...pinnedColumnIds(columns, userPinnedIds), ...userPinnedIds], end: [] };
}

function pinnedColumnIds<TData extends object>(columns: readonly AnyDataTableColumn<TData>[], userPinnedIds: readonly string[]): string[] {
	const lastPinnedIndex = columns.findLastIndex(column =>
		columnPinnedIds(column, userPinnedIds).length > 0 || leafIds(column).some(id => userPinnedIds.includes(id)));

	return columns.flatMap((column, index) => {
		if (column.kind !== undefined)
			return index < lastPinnedIndex ? [column.id] : [];

		return columnPinnedIds(column, userPinnedIds);
	});
}

export function pinnableColumnIds<TData extends object>(columns: readonly DataTableColumn<TData>[]): string[] {
	return columns.flatMap(pinnableIds);
}

function pinnableIds<TData extends object>(column: AnyDataTableColumn<TData>): string[] {
	if (column.columns)
		return pinnableColumnIds(column.columns);

	if (column.kind !== undefined || column.pinned)
		return [];

	return [columnId(column)];
}

function columnPinnedIds<TData extends object>(column: AnyDataTableColumn<TData>, userPinnedIds: readonly string[]): string[] {
	if (column.columns)
		return pinnedColumnIds(column.columns, userPinnedIds);

	if (!column.pinned)
		return [];

	return [columnId(column)];
}

export function toExportValues<TData extends object>(columns: readonly DataTableColumn<TData>[]): DataTableExportValues<TData> {
	return new Map(columns.flatMap(columnExportValue));
}

function columnExportValue<TData extends object>(column: AnyDataTableColumn<TData>): [string, (row: TData) => DataTableExportValue][] {
	if (column.columns)
		return [...toExportValues(column.columns)];

	if (isAccessorKeyColumn(column)) {
		const { accessorKey, exportValue } = column;

		return exportValue ? [[columnId(column), row => exportValue({ row, value: row[accessorKey] })]] : [];
	}

	const { accessorFn, exportValue } = column;

	return exportValue ? [[columnId(column), row => exportValue({ row, value: accessorFn?.(row) })]] : [];
}

function footerDef<TData extends object>(footer: DataTableColumnFooter<TData> | undefined): KitColumnDef<TData>['footer'] {
	if (typeof footer !== 'function')
		return footer;

	return ({ table }) => footer({ rows: getDisplayedRows(table).map(row => row.original) });
}

export function hideableColumnIds<TData extends object>(columns: readonly DataTableColumn<TData>[]): string[] {
	return columns.flatMap(hideableIds);
}

function hideableIds<TData extends object>(column: AnyDataTableColumn<TData>): string[] {
	if (column.columns)
		return hideableColumnIds(column.columns);

	if (column.kind !== undefined || column.hideable === false)
		return [];

	return [columnId(column)];
}

function columnId<TData>(column: AnyDataTableColumn<TData>): string {
	return isAccessorKeyColumn(column) ? column.id ?? column.accessorKey : column.id;
}

export function leafColumnIds<TData extends object>(columns: readonly DataTableColumn<TData>[]): string[] {
	return columns.flatMap(leafIds);
}

function leafIds<TData extends object>(column: AnyDataTableColumn<TData>): string[] {
	if (column.columns)
		return leafColumnIds(column.columns);

	return [columnId(column)];
}
