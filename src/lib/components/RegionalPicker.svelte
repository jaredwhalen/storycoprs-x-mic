<script lang="ts">
	import type { Market } from '#lib/content/types.ts';
	import { isPlaceholder, realText } from '#lib/content/text.ts';
	import { assetUrl } from '#lib/paths.ts';

	let { markets = [] }: { markets?: Market[] } = $props();

	let selectedId = $state<string | undefined>(undefined);

	const active = $derived(markets.find((m) => m.id === selectedId) ?? markets[0]);

	/** "Louisiana — Shreveport" → { state, city } */
	function splitLabel(label: string | undefined): { state: string; city: string } {
		const [state = '', city = ''] = (label ?? '').split('—').map((part) => part.trim());
		return { state, city };
	}

	function silhouetteSrc(market: Market): string | undefined {
		const value = realText(market.silhouette);
		return value && /^(\/|https?:)/.test(value) ? assetUrl(value) : undefined;
	}

	/** Strip "[Placeholder: …]" brackets so unfinished copy reads as a quiet note. */
	function note(value: string | undefined): string | undefined {
		const trimmed = value?.trim();
		if (!trimmed) return undefined;
		return isPlaceholder(trimmed) ? trimmed.replace(/^\[Placeholder:\s*/, '').replace(/\]$/, '') : trimmed;
	}
</script>

{#if markets.length > 0}
	<div class="picker">
		<ul class="picker__tabs" role="tablist" aria-label="Regional markets">
			{#each markets as market, i (market.id ?? i)}
				{@const parts = splitLabel(market.label)}
				{@const selected = active?.id === market.id}
				{@const src = silhouetteSrc(market)}
				<li role="presentation">
					<button
						type="button"
						role="tab"
						id="market-tab-{market.id}"
						aria-selected={selected}
						aria-controls="market-panel"
						class={['tab', selected && 'tab--active']}
						onclick={() => (selectedId = market.id)}
					>
						<span class="tab__shape" aria-hidden="true">
							{#if src}
								<img {src} alt="" />
							{:else}
								<span class="tab__abbr">{(market.id ?? '').toUpperCase()}</span>
							{/if}
						</span>
						<span class="tab__state">{parts.state}</span>
						<span class="tab__city">{parts.city}</span>
					</button>
				</li>
			{/each}
		</ul>

		{#if active}
			<div class="picker__panel" id="market-panel" role="tabpanel" aria-labelledby="market-tab-{active.id}">
				<p class="panel__title">{active.label}</p>
				{#if note(active.story)}
					<p class={['panel__story', isPlaceholder(active.story) && 'panel__story--placeholder']}>
						{note(active.story)}
					</p>
				{/if}
				{#if note(active.cta_label)}
					<a
						class={['btn', isPlaceholder(active.cta_label) && 'btn--placeholder']}
						href={active.cta_href || '#'}
					>
						{note(active.cta_label)}
					</a>
				{/if}
			</div>
		{/if}
	</div>
{/if}

<style>
	.picker {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		width: 100%;
	}

	.picker__tabs {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-5);
	}

	.tab {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		width: 100%;
		padding: var(--space-5) var(--space-4);
		border: 2px solid transparent;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		cursor: pointer;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.tab:hover {
		box-shadow: var(--shadow-card-active);
	}

	.tab--active {
		border-color: var(--color-olive);
	}

	/* Placeholder silhouette: organic blob until state art arrives. */
	.tab__shape {
		display: grid;
		place-items: center;
		width: 7rem;
		height: 7rem;
		margin-bottom: var(--space-2);
		border-radius: 58% 42% 55% 45% / 48% 56% 44% 52%;
		background: color-mix(in srgb, var(--color-olive) 14%, var(--color-cream));
		color: var(--color-olive);
		transition: background 0.2s ease;
	}

	.tab--active .tab__shape {
		background: var(--color-olive);
		color: var(--color-cream);
	}

	.tab__shape img {
		width: 80%;
		height: 80%;
		object-fit: contain;
	}

	.tab__abbr {
		font-size: 1.75rem;
		font-weight: var(--fw-bold);
		letter-spacing: 0.04em;
	}

	.tab__state {
		font-size: 1.125rem;
		font-weight: var(--fw-bold);
	}

	.tab__city {
		font-size: var(--fs-sm);
		color: var(--color-ink-muted);
		text-align: center;
	}

	.picker__panel {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
		padding: var(--space-6);
		border-left: 5px solid var(--color-olive);
		border-radius: 0 var(--radius-card) var(--radius-card) 0;
		background: var(--color-white);
		box-shadow: var(--shadow-card);
	}

	.panel__title {
		font-size: 1.25rem;
		font-weight: var(--fw-bold);
	}

	.panel__story--placeholder {
		color: var(--color-ink-muted);
		font-style: italic;
	}

	.btn--placeholder {
		background: var(--color-olive);
	}

	@media (max-width: 640px) {
		.picker__tabs {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-3);
		}

		.tab {
			flex-direction: row;
			flex-wrap: wrap;
			justify-content: flex-start;
			gap: var(--space-1) var(--space-4);
			text-align: left;
		}

		.tab__shape {
			width: 4rem;
			height: 4rem;
			margin-bottom: 0;
		}

		.tab__abbr {
			font-size: 1.125rem;
		}
	}
</style>
