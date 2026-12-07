<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import QuoteBubble from './QuoteBubble.svelte';

	let {
		quotes = [],
		interleave = false
	}: {
		quotes?: Quote[];
		/** Alternate left/right quotes for a zigzag instead of keeping copy order. */
		interleave?: boolean;
	} = $props();

	const ordered = $derived.by(() => {
		if (!interleave) return quotes;
		const left = quotes.filter((q) => q.side !== 'right');
		const right = quotes.filter((q) => q.side === 'right');
		const out: Quote[] = [];
		for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
			if (left[i]) out.push(left[i]);
			if (right[i]) out.push(right[i]);
		}
		return out;
	});
</script>

{#if ordered.length > 0}
	<ul class="quotes">
		{#each ordered as quote, i (quote.id ?? i)}
			<li
				class={[
					'quotes__item',
					`quotes__item--${quote.side === 'right' ? 'right' : quote.side === 'center' ? 'center' : 'left'}`
				]}
			>
				<QuoteBubble {quote} shape={i} />
			</li>
		{/each}
	</ul>
{/if}

<style>
	.quotes {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		width: 100%;
	}

	.quotes__item {
		width: min(100%, 36rem);
	}

	.quotes__item--left {
		margin-right: auto;
	}

	.quotes__item--right {
		margin-left: auto;
	}

	.quotes__item--center {
		margin-inline: auto;
		width: min(100%, 46rem);
	}

	@media (max-width: 720px) {
		.quotes__item {
			width: 100%;
		}
	}
</style>
