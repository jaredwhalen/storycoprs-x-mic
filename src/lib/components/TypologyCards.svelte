<script lang="ts">
	import { slide } from 'svelte/transition';
	import type { Card } from '#lib/content/types.ts';
	import { assetUrl } from '#lib/paths.ts';
	import { typologyAccent } from '#lib/typology.ts';

	let { cards = [] }: { cards?: Card[] } = $props();

	let selectedId = $state<string | null>(null);

	function toggle(id: string) {
		selectedId = selectedId === id ? null : id;
	}
</script>

<ul class="cards">
	{#each cards as card, i (card.id ?? i)}
		{@const id = card.id ?? String(i)}
		{@const open = selectedId === id}
		<li class={['cards__item', open && 'cards__item--open']}>
			<button
				type="button"
				class={['card', open && 'card--open']}
				style:--accent={typologyAccent(card.id)}
				aria-expanded={open}
				aria-controls="typology-summary-{id}"
				onclick={() => toggle(id)}
			>
				<span class="card__head">
					{#if card.icon}
						<img class="card__icon" src={assetUrl(card.icon)} width="89" height="89" alt="" />
					{/if}
					<span class="card__label">{card.label}</span>
					<span class="card__plus" aria-hidden="true"></span>
				</span>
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
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: var(--space-5);
		width: 100%;
	}

	.cards__item {
		display: flex;
	}

	/* Selected card expands across the row to make room for its summary. */
	.cards__item--open {
		grid-column: 1 / -1;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		width: 100%;
		padding: var(--space-5);
		border: 0;
		border-top: 5px solid var(--accent);
		border-radius: 0 0 var(--radius-card) var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		text-align: left;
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

	.card__head {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.card__icon {
		width: 4rem;
		height: 4rem;
		border-radius: 50%;
		flex: none;
	}

	.card__label {
		flex: 1;
		font-size: 1.25rem;
		font-weight: var(--fw-bold);
		line-height: 1.2;
	}

	.card__plus {
		position: relative;
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
	}

	.card__plus::before,
	.card__plus::after {
		content: '';
		position: absolute;
		inset: 50% 0 auto;
		height: 2px;
		margin-top: -1px;
		background: var(--color-charcoal);
		transition: transform 0.2s ease;
	}

	.card__plus::after {
		transform: rotate(90deg);
	}

	.card--open .card__plus::after {
		transform: rotate(0deg);
	}

	.card__summary {
		display: block;
		font-size: var(--fs-body);
		line-height: var(--lh-body);
	}

	@media (max-width: 860px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-4);
		}
	}

	@media (max-width: 520px) {
		.cards {
			grid-template-columns: minmax(0, 1fr);
		}

		.card {
			padding: var(--space-4);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.card,
		.card__plus::before,
		.card__plus::after {
			transition: none;
		}
	}
</style>
