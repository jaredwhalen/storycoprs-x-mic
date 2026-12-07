<script lang="ts">
	import type { Card } from '#lib/content/types.ts';
	import { realText } from '#lib/content/text.ts';
	import { assetUrl } from '#lib/paths.ts';

	let { cards = [] }: { cards?: Card[] } = $props();

	/** Only treat `media` as an image when it's a real path/URL (not a [Placeholder: …] note). */
	function stillFor(card: Card): string | undefined {
		const media = realText(card.media);
		return media && /^(\/|https?:)/.test(media) ? assetUrl(media) : undefined;
	}
</script>

<ul class="cards">
	{#each cards as card, i (card.id ?? i)}
		{@const still = stillFor(card)}
		{@const href = realText(card.href)}
		<li class="item">
			{#if href}
				<a class="card" {href} target="_blank" rel="noopener">
					{@render face(card, still)}
				</a>
			{:else}
				<div class="card card--static">
					{@render face(card, still)}
				</div>
			{/if}
		</li>
	{/each}
</ul>

{#snippet face(card: Card, still: string | undefined)}
	<span class={['card__media', card.id === 'control' && 'card__media--control']}>
		{#if still}
			<img src={still} alt="" loading="lazy" />
		{/if}
		<span class="card__play" aria-hidden="true">
			<svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor">
				<path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z" />
			</svg>
		</span>
	</span>
	<span class="card__label">{card.label}</span>
{/snippet}

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-5);
		width: 100%;
	}

	.card {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		text-decoration: none;
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}

	a.card:hover {
		transform: translateY(-3px);
		box-shadow: var(--shadow-card-active);
	}

	.card__media {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 3 / 4;
		background: linear-gradient(160deg, var(--color-charcoal), #4a5c68);
		color: var(--color-cream);
	}

	.card__media--control {
		background: linear-gradient(160deg, #6f7a82, var(--color-control));
	}

	.card__media img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.card__play {
		position: relative;
		display: grid;
		place-items: center;
		width: 3.75rem;
		height: 3.75rem;
		border-radius: 50%;
		background: var(--color-oxblood);
		color: var(--color-white);
		padding-left: 0.2rem;
	}

	.card__label {
		padding: var(--space-4) var(--space-5);
		font-size: 1.0625rem;
		font-weight: var(--fw-bold);
		text-align: center;
	}

	@media (max-width: 960px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 420px) {
		.cards {
			gap: var(--space-3);
		}
	}
</style>
