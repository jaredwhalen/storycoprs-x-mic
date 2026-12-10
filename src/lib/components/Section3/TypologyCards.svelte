<script lang="ts">
	import { slide } from 'svelte/transition';
	import { tick } from 'svelte';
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
	const SLIDE_MS = 220;

	let selectedId = $state<string | null>(null);
	let cardsEl: HTMLUListElement | undefined = $state();
	/** Keeps the grid tall enough for one open summary so sticky centering doesn’t jump. */
	let reservePx = $state<number | null>(null);

	/** Lock interaction once morph visibly starts (not merely bridge p > 0). */
	const morphLocksCards = $derived(
		typologyBridge.morph > 0 && !typologyBridge.reduced
	);

	/** Collapse any open card when the Section 3→4 morph scrub begins. */
	$effect(() => {
		if (morphLocksCards && selectedId !== null) {
			selectedId = null;
		}
	});

	function cardsFullyOpaque() {
		const stage = document.getElementById('typology');
		const p = Number.parseFloat(stage?.dataset.progress ?? '0');
		return Number.isFinite(p) && p >= CARDS_REVEAL_DONE - 0.001;
	}

	function isNarrow() {
		return typeof matchMedia !== 'undefined' && matchMedia('(max-width: 720px)').matches;
	}

	function measureSummaryHeights(widthPx: number): number {
		let max = 0;
		for (const card of cards) {
			const text = card.summary?.trim();
			if (!text) continue;
			const probe = document.createElement('span');
			probe.style.cssText = [
				'position:absolute',
				'left:-9999px',
				'top:0',
				'visibility:hidden',
				'display:block',
				`width:${Math.max(80, widthPx)}px`,
				'padding-inline:0.25rem',
				'font-family:var(--font-sans)',
				'font-size:var(--fs-sm)',
				'font-weight:var(--fw-regular)',
				'line-height:1.45',
				'text-align:left',
				'box-sizing:border-box'
			].join(';');
			probe.textContent = text;
			document.body.appendChild(probe);
			max = Math.max(max, probe.getBoundingClientRect().height);
			probe.remove();
		}
		return max;
	}

	async function measureReserve() {
		const list = cardsEl;
		if (!list) return;

		// Mobile scrolls in document flow — no sticky center jump to defend.
		if (isNarrow()) {
			reservePx = null;
			return;
		}

		const sample = list.querySelector('.card') as HTMLElement | null;
		const contentW = sample?.clientWidth ?? list.clientWidth;
		const maxSummary = measureSummaryHeights(contentW);

		// Drop min-height, wait a frame, measure the natural closed grid, then
		// re-apply reserve — avoids compounding on ResizeObserver loops.
		const openId = selectedId;
		reservePx = null;
		await tick();
		if (cardsEl !== list) return;
		if (isNarrow()) {
			reservePx = null;
			return;
		}

		let gridH = list.getBoundingClientRect().height;
		if (openId) {
			const openSummary = list.querySelector(`#typology-summary-${CSS.escape(openId)}`);
			if (openSummary) {
				gridH -= openSummary.getBoundingClientRect().height;
			}
		}

		const next = Math.ceil(gridH + maxSummary + 8);
		if (next > 0) reservePx = next;
	}

	$effect(() => {
		void cards;
		if (!cardsEl) return;

		let cancelled = false;
		let lastWidth = 0;
		let measuring = false;

		const run = () => {
			if (cancelled || !cardsEl || measuring) return;
			const w = Math.round(cardsEl.getBoundingClientRect().width);
			const narrow = isNarrow();
			// Remeasure on width change, or when crossing the mobile breakpoint.
			if (w === lastWidth && reservePx != null && !narrow) return;
			if (w === lastWidth && reservePx == null && narrow) return;
			lastWidth = w;
			measuring = true;
			void measureReserve().finally(() => {
				measuring = false;
			});
		};
		void tick().then(run);

		const ro = new ResizeObserver(run);
		ro.observe(cardsEl);
		window.addEventListener('resize', run);
		return () => {
			cancelled = true;
			ro.disconnect();
			window.removeEventListener('resize', run);
		};
	});

	/** Mobile only: pin the card top under the sticky nav. */
	function scrollCardToViewportTop(id: string) {
		if (!isNarrow()) return;
		const el = document.querySelector(`[data-typology-id="${CSS.escape(id)}"]`);
		if (!el) return;
		const measured = document.querySelector('header, .nav')?.getBoundingClientRect().height;
		const fallback = Number.parseFloat(
			getComputedStyle(document.documentElement).getPropertyValue('--nav-height')
		);
		const nav = measured ?? (Number.isFinite(fallback) ? fallback : 0);
		const top = el.getBoundingClientRect().top + window.scrollY - nav;
		window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
	}

	/** Mobile: scroll as soon as the card is open (close is instant, so no bob). */
	async function bringExpandedCardIntoView(id: string) {
		if (!isNarrow()) return;
		await tick();
		if (selectedId === id) scrollCardToViewportTop(id);
	}

	function toggle(id: string) {
		if (morphLocksCards) return;
		const opening = selectedId !== id;
		if (!opening) {
			selectedId = null;
			return;
		}

		// Desktop+mobile: scroll stage to fully-revealed rest before interacting.
		if (!cardsFullyOpaque()) {
			scrollToTypologyRest();
		}

		selectedId = id;
		// Pin expanded card under the nav — mobile only, immediately.
		if (isNarrow()) void bringExpandedCardIntoView(id);
	}
</script>

<ul
	class="cards"
	bind:this={cardsEl}
	style:min-height={reservePx != null ? `${reservePx}px` : undefined}
>
	{#each cards as card, i (card.id ?? i)}
		{@const id = card.id ?? String(i)}
		{@const open = selectedId === id}
		{@const isFocus = FOCUS.has(id)}
		<li class={['cards__item', open && 'cards__item--open', !isFocus && 'cards__item--fade']}>
			<button
				type="button"
				class={[
					'card',
					open && 'card--open',
					isFocus && 'card--focus',
					morphLocksCards && 'card--bridge-locked'
				]}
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
					<span id="typology-summary-{id}" class="card__summary" in:slide={{ duration: SLIDE_MS }}>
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
		/* Six equal tracks — avoid auto-fit wrapping the last card on desktop. */
		grid-template-columns: repeat(6, minmax(0, 1fr));
		align-items: start;
		gap: var(--space-3);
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

	.card--bridge-locked {
		cursor: default;
	}

	.card--bridge-locked:hover {
		transform: none;
		box-shadow: var(--shadow-card);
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

	@media (max-width: 720px) {
		.cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--space-3);
		}

		.card {
			padding: var(--space-1) var(--space-1) var(--space-2);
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
