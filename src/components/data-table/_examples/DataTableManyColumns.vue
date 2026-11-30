<script setup lang="ts">
import type { DataTableColumn } from 'shonk-ui';
import { DataTable, DataTableColumnToggle, useDataTable, useStoredColumnPinning, useStoredColumnVisibility } from 'shonk-ui';

interface Account {
	id: string;
	name: string;
	metrics: number[];
}

const metricNames = ['Visits', 'Signups', 'Trials', 'Upgrades', 'Churned', 'Revenue', 'Refunds', 'Tickets', 'NPS', 'Sessions', 'Bounce', 'Pages', 'Avg time', 'Leads', 'Calls', 'Meetings', 'Deals', 'Lost', 'Pipeline'];

const accounts: Account[] = ['Acme', 'Globex', 'Initech', 'Umbrella', 'Hooli', 'Stark'].map((name, index) => ({
	id: String(index + 1),
	name,
	metrics: metricNames.map((_, metricIndex) => (index * 37 + metricIndex * 13) % 500),
}));

const columns: DataTableColumn<Account>[] = [
	{ accessorKey: 'name', header: 'Account', hideable: false, class: 'font-medium whitespace-nowrap' },
	...metricNames.map((metricName, metricIndex): DataTableColumn<Account> => ({
		id: `metric-${metricIndex}`,
		header: metricName,
		accessorFn: account => account.metrics[metricIndex],
		align: 'end',
		class: 'tabular-nums',
		headerClass: 'whitespace-nowrap',
	})),
];

const columnVisibility = useStoredColumnVisibility('shonk-ui-example-account-columns', columns);

const columnPinning = useStoredColumnPinning('shonk-ui-example-account-column-pins', columns);

const table = useDataTable({ data: accounts, columns, getRowId: account => account.id, columnVisibility, pinnable: true, columnPinning });
</script>

<template>
	<div class="flex max-w-3xl flex-col gap-4">
		<div class="flex min-h-8 items-center justify-between gap-4">
			<p class="text-sm text-muted-foreground">
				Twenty columns scroll sideways: pin the ones to keep in view from their headers or from the column menu.
			</p>
			<DataTableColumnToggle :table="table" />
		</div>

		<DataTable :table="table" />
	</div>
</template>
