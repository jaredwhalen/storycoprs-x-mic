<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import RegionalPicker from './RegionalPicker.svelte';

	let { section, height, divider }: SlideProps = $props();

	const BODY_MARKS: MarkSpec[] = [{ phrase: '14 stories on Meta and YouTube', tone: 'bold' }];

	/** Enter reveals — timing aligned with Section 8 experiment cards. */
	const REVEAL_AT = 0.36;
	const REVEAL_SPAN = 0.16;
	const revealIntroAt = REVEAL_AT;
	const revealPromptAt = REVEAL_AT + 0.04;
	const revealCardsAt = REVEAL_AT + 0.06;
	const revealCardStep = 0.04;
	/** Draw while the section scrolls in — finish before the 150svh pin settles (~0.67). */
	const revealSquiggleFrom = 0.18;
	const revealSquiggleTo = 0.48;
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	width="wide"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tl" aria-hidden="true">
			<DrawSquiggle
				drive="progress"
				shape="positiveTl"
				stroke="#5D6844"
				width="clamp(14rem, 32vw, 24rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="markets"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-intro-at={revealIntroAt}
		style:--reveal-prompt-at={revealPromptAt}
		style:--reveal-cards-at={revealCardsAt}
		style:--reveal-card-step={revealCardStep}
	>
		<p class="markets__intro lead">
			<RichText text={section.body} marks={BODY_MARKS} />
		</p>

		<RegionalPicker markets={section.markets} stagger />
	</div>
</SectionShell>

<style>
	.flourish--tl {
		position: absolute;
		top: clamp(3.5rem, 8vh, 6rem);
		left: 0;
		pointer-events: none;
		z-index: 0;
	}

	.markets {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-7);
		width: 100%;
		padding-block: var(--space-6) var(--space-8);
		--in-intro: clamp(0, (var(--p) - var(--reveal-intro-at)) / var(--reveal-span), 1);
	}

	.markets__intro {
		margin: 0 auto;
		max-width: 38rem;
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
		opacity: var(--in-intro);
		transform: translate3d(0, calc((1 - var(--in-intro)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	@media (max-width: 720px) {
		.flourish--tl {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.markets__intro {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
