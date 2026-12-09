<script lang="ts">
	import { containsHtml, segmentText, type MarkSpec } from '#lib/content/rich.ts';

	let { text, marks = [] }: { text?: string; marks?: MarkSpec[] } = $props();

	const hasHtml = $derived(containsHtml(text));
	/** Phrase marks are skipped when authors use tags directly. */
	const segments = $derived(hasHtml ? [] : segmentText(text, marks));
</script>

{#if hasHtml}
	<!-- Trusted editorial copy (Google Doc → ArchieML CMS), so raw HTML is rendered as authored. -->
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	{@html text}
{:else}
	{#each segments as segment, i (`${i}:${segment.text}`)}
		{#if segment.tone === 'bold'}
			<strong>{segment.text}</strong>
		{:else if segment.tone}
			<mark class="mark mark--{segment.tone}">{segment.text}</mark>
		{:else}
			{segment.text}
		{/if}
	{/each}
{/if}
