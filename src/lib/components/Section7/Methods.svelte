<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import MethodColumns from './MethodColumns.svelte';

	let { section, height }: SlideProps = $props();

	const REVEAL_AT = 0.35;
	const REVEAL_SPAN = 0.18;
	const revealHeadAt = REVEAL_AT;
	const revealBodyAt = REVEAL_AT + 0.04;
	const revealCardsAt = REVEAL_AT + 0.08;
	const revealCardStep = 0.045;
	const revealSquiggleFrom = REVEAL_AT + 0.04;
	const revealSquiggleTo = REVEAL_AT + 0.36;
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tl">
			<DrawSquiggle
				drive="progress"
				shape="methodsTl"
				stroke="#A42F30"
				width="clamp(14rem, 30vw, 22rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
		<div class="flourish flourish--tr">
			<DrawSquiggle
				drive="progress"
				shape="methodsTr"
				stroke="#264C60"
				width="clamp(11rem, 24vw, 18rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="methods-slide"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-head-at={revealHeadAt}
		style:--reveal-body-at={revealBodyAt}
		style:--reveal-cards-at={revealCardsAt}
		style:--reveal-card-step={revealCardStep}
	>
		<div class="methods-slide__intro">
			{#if section.headline}
				<h2 class="methods-slide__headline">{section.headline}</h2>
			{/if}
			{#if section.body}
				<p class="methods-slide__body lead"><RichText text={section.body} /></p>
			{/if}
		</div>

		<MethodColumns columns={section.columns} stagger />
	</div>
</SectionShell>

<style>
	.flourish {
		position: absolute;
		pointer-events: none;
		z-index: 0;
		/* Fade with the rest of Methods during the survey-header handoff. */
		opacity: var(--survey-rest-o, 1);
	}

	.flourish--tl {
		top: clamp(4.5rem, 9vh, 6.5rem);
		left: 0;
	}

	.flourish--tr {
		top: clamp(5rem, 12vh, 8rem);
		right: 0;
	}

	.methods-slide {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		width: 100%;
		/* Room under the cards when the stage grows for tall content. */
		padding-bottom: var(--space-5);
		--in-head: clamp(0, (var(--p) - var(--reveal-head-at)) / var(--reveal-span), 1);
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
	}

	.methods-slide__intro {
		display: flex;
		flex-direction: column;
		gap: var(--space-5);
		width: min(100%, var(--column));
		margin-inline: auto;
		text-align: left;
	}

	.methods-slide__headline,
	.methods-slide__body {
		margin: 0;
		opacity: calc(var(--reveal-o, 0) * var(--survey-rest-o, 1));
		transform: translate3d(0, calc((1 - var(--reveal-o, 0)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	.methods-slide__headline {
		font-size: var(--fs-h2);
		font-weight: var(--fw-bold);
		line-height: var(--lh-tight);
		text-wrap: balance;
		--reveal-o: var(--in-head);
	}

	.methods-slide__body {
		font-weight: var(--fw-regular);
		text-wrap: pretty;
		--reveal-o: var(--in-body);
	}

	@media (prefers-reduced-motion: reduce) {
		.methods-slide__headline,
		.methods-slide__body {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
