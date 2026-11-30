<script setup lang="ts" generic="TData extends object">
import type { Column } from '@tanstack/vue-table';
import type { HTMLAttributes } from 'vue';
import type { KitFeatures } from '../core/features';
import { PinIcon } from '@lucide/vue';
import { computed } from 'vue';
import { useLocale } from '@/locales';
import { cn } from '@/utils';

const props = defineProps<{
	column: Column<KitFeatures, TData, unknown>;
	label: string;
	class?: HTMLAttributes['class'];
}>();

const locale = useLocale();

const pinned = computed(() => props.column.getIsPinned() === 'start');

function togglePinned() {
	if (!pinned.value)
		props.column.toggleVisibility(true);

	props.column.pin(pinned.value ? false : 'start');
}
</script>

<template>
	<button
		type="button"
		:class="cn('inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-sm text-muted-foreground opacity-0 outline-none group-hover/head-cell:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-default aria-pressed:text-foreground aria-pressed:opacity-100 pointer-coarse:opacity-100', props.class)"
		:aria-label="locale.dataTable.pinColumnLabel(label)"
		:aria-pressed="pinned"
		:disabled="!column.getCanPin()"
		@click="togglePinned"
	>
		<PinIcon :class="pinned ? 'size-3.5 fill-current' : 'size-3.5'" />
	</button>
</template>
