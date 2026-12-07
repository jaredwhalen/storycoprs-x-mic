<script lang="ts">
	import { segmentText, type MarkSpec } from '#lib/content/rich.ts';

	let { text, marks = [] }: { text?: string; marks?: MarkSpec[] } = $props();

	const segments = $derived(segmentText(text, marks));
</script>

{#each segments as segment, i (`${i}:${segment.text}`)}
	{#if segment.tone === 'bold'}
		<strong>{segment.text}</strong>
	{:else if segment.tone}
		<mark class="mark mark--{segment.tone}">{segment.text}</mark>
	{:else}
		{segment.text}
	{/if}
{/each}
