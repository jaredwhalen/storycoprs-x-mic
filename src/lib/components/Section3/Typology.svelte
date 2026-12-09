<script lang="ts">
	import ClickIcon from '#lib/components/shared/ClickIcon.svelte';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import TypologyCards from './TypologyCards.svelte';

	let { section, height }: SlideProps = $props();

	/** `--p` threshold where enter reveals begin (finish before the interactive hold). */
	const REVEAL_AT = 0.1;
	const REVEAL_SPAN = 0.22;

	const revealLeadAt = REVEAL_AT;
	const revealPromptAt = REVEAL_AT + 0.06;
	const revealCardsAt = REVEAL_AT + 0.1;
	const revealRedTo = REVEAL_AT + REVEAL_SPAN;
	const revealOliveFrom = REVEAL_AT + 0.05;
	const revealOliveTo = REVEAL_AT + 0.3;

	const PROMPT = 'Select a card to explore each approach.';
	const LEAD_MARKS: MarkSpec[] = [
		{ phrase: 'six approaches to connecting across differences', tone: 'bold' }
	];

	const lead = $derived.by(() => {
		const body = section.body?.trim() ?? '';
		const idx = body.toLowerCase().lastIndexOf(PROMPT.toLowerCase());
		if (idx === -1) return body;
		return body.slice(0, idx).trim();
	});
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="frame"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tl">
			<DrawSquiggle
				drive="progress"
				shape="cornerFrame"
				stroke="#A42F30"
				width="clamp(10rem, 22vw, 19rem)"
				from={REVEAL_AT}
				to={revealRedTo}
			/>
		</div>
		<div class="flourish flourish--br">
			<DrawSquiggle
				drive="progress"
				shape="corner"
				stroke="#5D6844"
				width="clamp(10rem, 22vw, 19rem)"
				from={revealOliveFrom}
				to={revealOliveTo}
			/>
		</div>
	{/snippet}

	<div
		class="typology"
		style:--reveal-lead-at={revealLeadAt}
		style:--reveal-prompt-at={revealPromptAt}
		style:--reveal-cards-at={revealCardsAt}
		style:--reveal-span={REVEAL_SPAN}
	>
		<div class="typology__copy">
			<p class="typology__lead">
				<RichText text={lead} marks={LEAD_MARKS} />
			</p>
			<p class="typology__prompt">
				<ClickIcon class="typology__click" />
				<span>{PROMPT}</span>
			</p>
		</div>
		<div class="typology__cards">
			<TypologyCards cards={section.cards} />
		</div>
	</div>
</SectionShell>

<style>
	.flourish {
		position: absolute;
		pointer-events: none;
		z-index: 0;
	}

	.flourish--tl {
		top: calc(var(--nav-height) + clamp(0.25rem, 1vh, 0.75rem));
		left: clamp(1.5rem, 4vw, 3.5rem);
	}

	.flourish--br {
		right: clamp(1.5rem, 4vw, 3.5rem);
		bottom: clamp(0.5rem, 2vh, 1.25rem);
	}

	.typology {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--space-7);
		width: 100%;
		--in-lead: clamp(0, (var(--p) - var(--reveal-lead-at)) / var(--reveal-span), 1);
		--in-prompt: clamp(0, (var(--p) - var(--reveal-prompt-at)) / var(--reveal-span), 1);
		--in-cards: clamp(0, (var(--p) - var(--reveal-cards-at)) / var(--reveal-span), 1);
	}

	.typology__copy,
	.typology__cards {
		opacity: var(--reveal-o, 1);
		transform: translate3d(0, calc((1 - var(--reveal-o, 1)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	/* Column-width copy, centered in the frame; cards can go wider. */
	.typology__copy {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
		width: min(100%, var(--column));
		margin-inline: auto;
		--reveal-o: var(--in-lead);
	}

	.typology__lead {
		margin: 0;
		font-size: var(--fs-lead);
		line-height: var(--lh-snug);
		text-wrap: pretty;
	}

	.typology__prompt {
		display: inline-flex;
		align-items: center;
		gap: 0.55rem;
		margin: 0;
		font-size: clamp(0.95rem, 0.88rem + 0.3vw, 1.125rem);
		font-weight: var(--fw-bold);
		line-height: 1.3;
		/* Undo global `p { text-wrap: pretty }` — it wraps early for “balance”. */
		text-wrap: wrap;
		opacity: clamp(0, (var(--p) - var(--reveal-prompt-at)) / var(--reveal-span), 1);
		transform: translate3d(
			0,
			calc((1 - clamp(0, (var(--p) - var(--reveal-prompt-at)) / var(--reveal-span), 1)) * 1.25rem),
			0
		);
	}

	.typology__prompt :global(.typology__click) {
		width: 1.375rem;
		height: 1.375rem;
	}

	.typology__cards {
		width: 100%;
		--reveal-o: var(--in-cards);
	}

	/* Open/interactive cards must never sit at partial enter-reveal opacity. */
	.typology__cards:has([aria-expanded='true']) {
		opacity: 1;
		transform: none;
		will-change: auto;
	}

	/*
	 * Extra hold below the grid on mobile so the chip morph doesn’t start
	 * until cards are fully in view and there’s room to expand one.
	 */
	@media (max-width: 720px) {
		.typology {
			padding-bottom: min(42vh, 22rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.typology__copy,
		.typology__prompt,
		.typology__cards {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
