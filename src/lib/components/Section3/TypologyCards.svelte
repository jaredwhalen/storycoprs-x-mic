<script lang="ts">
	import { slide } from 'svelte/transition';
	import {
		CARDS_REVEAL_DONE,
		scrollToTypologyRest,
		typologyBridge
	} from '#lib/bridge.svelte.ts';
	import type { Card } from '#lib/content/types.ts';
	import { assetUrl } from '#lib/paths.ts';
	import { typologyAccent } from '#lib/typology.ts';

	let { cards = [] }: { cards?: Card[] } = $props();

	const FOCUS = new Set(['uncertain', 'obstructed']);

	let selectedId = $state<string | null>(null);

	/** Collapse any open card before the Section 3→4 scrub begins. */
	$effect(() => {
		if (typologyBridge.p > 0 && selectedId !== null) {
			selectedId = null;
		}
	});

	function cardsFullyOpaque() {
		const stage = document.getElementById('typology');
		const p = Number.parseFloat(stage?.dataset.progress ?? '0');
		return Number.isFinite(p) && p >= CARDS_REVEAL_DONE - 0.001;
	}

	function toggle(id: string) {
		if (typologyBridge.p > 0) return;
		const opening = selectedId !== id;
		if (opening && !cardsFullyOpaque()) {
			// Bring the grid to full opacity first; open after the rest scroll lands.
			scrollToTypologyRest();
			selectedId = id;
			return;
		}
		selectedId = opening ? id : null;
		if (opening) scrollToTypologyRest();
	}
</script>

<ul class="cards">
	{#each cards as card, i (card.id ?? i)}
		{@const id = card.id ?? String(i)}
		{@const open = selectedId === id}
		{@const isFocus = FOCUS.has(id)}
		<li class={['cards__item', open && 'cards__item--open', !isFocus && 'cards__item--fade']}>
			<button
				type="button"
				class={['card', open && 'card--open', isFocus && 'card--focus']}
				style:--accent={typologyAccent(card.id)}
				data-typology-id={id}
				aria-expanded={open}
				aria-controls="typology-summary-{id}"
				onclick={() => toggle(id)}
			>
				{#if card.icon}
					<img class="card__icon" src={assetUrl(card.icon)} width="89" height="89" alt="" />
				{/if}
				<span class="card__label">{card.label}</span>
				{#if open && card.summary}
					<span id="typology-summary-{id}" class="card__summary" transition:slide={{ duration: 220 }}>
						{card.summary}
					</span>
				{/if}
			</button>
		</li>
	{/each}
</ul>

<style>
	.cards {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(11.5rem, 1fr));
		align-items: start;
		gap: var(--space-4);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.cards__item {
		display: flex;
		min-width: 0;
	}

	.cards__item--fade {
		opacity: var(--bridge-fade, 1);
	}

	/* Keep layout; hide while fixed clones scrub. */
	.card--focus {
		opacity: var(--bridge-source-o, 1);
	}

	/* Open card always solid — never inherit partial fade/reveal opacity. */
	.cards__item--open {
		opacity: 1;
	}

	.card {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-2);
		width: 100%;
		padding: var(--space-2) var(--space-2) var(--space-3);
		border: 0;
		border-top: 5px solid var(--accent);
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		text-align: center;
		cursor: pointer;
		transition:
			box-shadow 0.2s ease,
			transform 0.2s ease;
	}

	.card:hover {
		transform: translateY(-2px);
		box-shadow: var(--shadow-card-active);
	}

	.card--open {
		box-shadow: var(--shadow-card-active);
	}

	.card__icon {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 1;
		object-fit: contain;
		border-radius: 0.35rem;
	}

	.card__label {
		font-size: clamp(0.95rem, 0.85rem + 0.35vw, 1.125rem);
		font-weight: var(--fw-bold);
		line-height: 1.2;
	}

	.card__summary {
		display: block;
		width: 100%;
		padding-inline: var(--space-1);
		text-align: left;
		font-size: var(--fs-sm);
		font-weight: var(--fw-regular);
		line-height: 1.45;
		color: var(--color-charcoal);
	}

	@media (max-width: 560px) {
		.card {
			padding: var(--space-2) var(--space-2) var(--space-3);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card {
			transition: none;
		}

		.cards__item--fade,
		.card--focus {
			opacity: 1;
		}
	}
</style>
