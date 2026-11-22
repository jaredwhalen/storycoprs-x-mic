<script lang="ts">
	import { asset } from '$app/paths';
	import type { Card } from '../content/types.ts';
	import { isPlaceholder, mediaLabel, realText } from '../content/text.ts';
	import PlaceholderMedia from './PlaceholderMedia.svelte';

	let {
		cards = [],
		intro = ''
	}: {
		cards?: Card[];
		intro?: string;
	} = $props();

	let selected = $state<string | null>(null);

	function select(id: string | undefined) {
		if (!id) return;
		selected = selected === id ? null : id;
	}

	/** Site-root paths from copy (`/media/...`) → `$app/paths` asset URL. */
	function iconUrl(icon: string | undefined): string | undefined {
		const path = realText(icon);
		if (!path || isPlaceholder(path) || !path.startsWith('/')) return undefined;
		return asset(path.slice(1) as Parameters<typeof asset>[0]);
	}
</script>

<div class="typology">
	{#if intro}
		<p>{intro}</p>
	{/if}

	<ul class="typology__grid">
		{#each cards as card (card.id ?? card.label)}
			{@const src = iconUrl(card.icon)}
			<li>
				<button
					type="button"
					class={['card', { 'card--active': selected === card.id }]}
					data-color={card.color ?? 'olive'}
					onclick={() => select(card.id)}
					aria-pressed={selected === card.id}
				>
					<div class="card__icon">
						{#if src}
							<img
								class="card__icon-img"
								{src}
								alt=""
								width="89"
								height="89"
								decoding="async"
							/>
						{:else}
							<PlaceholderMedia
								kind="icon"
								label={mediaLabel(card.icon, '[Placeholder: typology icon]')}
								aspect="1 / 1"
								tone={card.color === 'oxblood'
									? 'oxblood'
									: card.color === 'slate'
										? 'charcoal'
										: 'olive'}
							/>
						{/if}
					</div>
					{#if realText(card.label)}
						<span class="card__label">{card.label}</span>
					{/if}
					{#if realText(card.summary)}
						<span class="card__summary">{card.summary}</span>
					{/if}
				</button>
			</li>
		{/each}
	</ul>
</div>

<style>
	.typology__grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9.5rem, 1fr));
		gap: 0.75rem;
	}

	.card {
		width: 100%;
		min-height: 100%;
		display: grid;
		gap: 0.55rem;
		padding: 0.85rem;
		text-align: left;
		border: 1px solid color-mix(in srgb, var(--color-charcoal) 18%, transparent);
		background: var(--color-white);
		color: inherit;
		font: inherit;
		cursor: pointer;
		transition:
			border-color 160ms ease,
			transform 160ms ease,
			box-shadow 160ms ease;
	}

	.card:hover {
		transform: translateY(-2px);
		box-shadow: 0 6px 18px rgba(48, 62, 72, 0.08);
	}

	.card--active {
		border-color: var(--color-oxblood);
		box-shadow: 0 0 0 1px var(--color-oxblood);
	}

	.card[data-color='olive'] {
		border-top: 3px solid var(--color-olive);
	}

	.card[data-color='oxblood'] {
		border-top: 3px solid var(--color-oxblood);
	}

	.card[data-color='slate'] {
		border-top: 3px solid var(--color-charcoal);
	}

	.card__icon {
		width: 3rem;
	}

	.card__icon-img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1 / 1;
		object-fit: contain;
		border-radius: 0.35rem;
	}

	.card__label {
		font-family: var(--font-display);
		font-weight: 650;
		font-size: 1.05rem;
	}

	.card__summary {
		font-size: 0.82rem;
		line-height: 1.35;
		color: color-mix(in srgb, var(--color-charcoal) 75%, transparent);
	}
</style>
