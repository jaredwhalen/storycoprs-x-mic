<script lang="ts">
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import ExperimentCards from './ExperimentCards.svelte';

	let {
		section,
		height,
		divider
	}: SlideProps & {
		surveyTitle?: string;
	} = $props();

	const BODY_MARKS: MarkSpec[] = [
		{ phrase: 'one of three StoryCorps stories', tone: 'bold' },
		{ phrase: 'control video.', tone: 'bold' }
	];

	const REVEAL_AT = 0.38;
	const REVEAL_SPAN = 0.16;
	const revealBodyAt = REVEAL_AT;
	const revealCardsAt = REVEAL_AT + 0.06;
	const revealCardStep = 0.04;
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
	<div
		class="experiment"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-body-at={revealBodyAt}
		style:--reveal-cards-at={revealCardsAt}
		style:--reveal-card-step={revealCardStep}
	>
		<!-- Space for the fixed Quantitative Survey header that drops in from Methods. -->
		<div class="experiment__header-slot" aria-hidden="true"></div>

		{#if section.body}
			<p class="experiment__body lead">
				<RichText text={section.body} marks={BODY_MARKS} />
			</p>
		{/if}

		<ExperimentCards cards={section.cards} stagger />
	</div>
</SectionShell>

<style>
	.experiment {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: 100%;
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
	}

	.experiment__header-slot {
		height: 2.85rem;
		width: 100%;
		flex-shrink: 0;
	}

	.experiment__body {
		margin: 0;
		width: min(100%, var(--column));
		text-align: left;
		text-wrap: pretty;
		opacity: var(--in-body);
		transform: translate3d(0, calc((1 - var(--in-body)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	@media (prefers-reduced-motion: reduce) {
		.experiment__body {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
