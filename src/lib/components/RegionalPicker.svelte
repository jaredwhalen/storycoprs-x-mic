<script lang="ts">
	import type { Market } from '../content/types.ts';
	import { isPlaceholder, mediaLabel, realText } from '../content/text.ts';
	import PlaceholderMedia from './PlaceholderMedia.svelte';

	let {
		markets = [],
		intro = ''
	}: {
		markets?: Market[];
		intro?: string;
	} = $props();

	let activeId = $state<string | null>(null);

	const active = $derived(markets.find((m) => m.id === activeId) ?? markets[0] ?? null);
</script>

<div class="regional">
	{#if intro}
		<p>{intro}</p>
	{/if}

	<div class="regional__pickers" role="tablist" aria-label="Regional markets">
		{#each markets as market (market.id ?? market.label)}
			<button
				type="button"
				role="tab"
				class={['chip', { 'chip--active': active?.id === market.id }]}
				aria-selected={active?.id === market.id}
				onclick={() => (activeId = market.id ?? null)}
			>
				{realText(market.label) ?? market.label}
			</button>
		{/each}
	</div>

	{#if active}
		<div class="regional__panel" role="tabpanel">
			<div class="regional__silhouette">
				<PlaceholderMedia
					kind="silhouette"
					label={mediaLabel(active.silhouette, '[Placeholder: state silhouette]')}
					aspect="4 / 3"
					tone="olive"
				/>
			</div>
			<div class="regional__copy">
				{#if realText(active.label)}
					<h3>{active.label}</h3>
				{/if}
				{#if active.story}
					<p class={isPlaceholder(active.story) ? 'placeholder-copy' : undefined}>{active.story}</p>
				{/if}
				{#if active.cta_label}
					<a
						class={['btn', isPlaceholder(active.cta_label) && 'btn--ghost']}
						href={active.cta_href || '#'}
					>
						{active.cta_label}
					</a>
				{/if}
			</div>
		</div>
	{/if}
</div>

<style>
	.regional {
		display: grid;
		gap: 1.25rem;
	}

	.regional__pickers {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.chip {
		padding: 0.45rem 0.9rem;
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 25%, transparent);
		background: var(--color-white);
		color: var(--color-charcoal);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		border-radius: var(--radius-soft);
	}

	.chip--active {
		background: var(--color-olive);
		border-color: var(--color-olive);
		color: var(--color-white);
	}

	.regional__panel {
		display: grid;
		grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		gap: 1.25rem;
		align-items: center;
	}

	.regional__copy h3 {
		margin: 0 0 0.65rem;
	}

	@media (max-width: 720px) {
		.regional__panel {
			grid-template-columns: 1fr;
		}
	}
</style>
