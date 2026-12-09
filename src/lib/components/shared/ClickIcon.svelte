<script lang="ts">
	import { MousePointerClick } from '@lucide/svelte';
	import type { ClassValue } from 'svelte/elements';

	let {
		class: className,
		size = 22
	}: {
		class?: ClassValue;
		size?: number;
	} = $props();
</script>

<MousePointerClick
	class={['click-icon', className]}
	{size}
	strokeWidth={2}
	aria-hidden="true"
/>

<style>
	:global(.click-icon) {
		display: block;
		flex: none;
		color: var(--color-charcoal);
	}
</style>
