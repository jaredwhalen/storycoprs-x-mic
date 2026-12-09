<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import StatCallout from '#lib/components/shared/StatCallout.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';

	let { section, height, divider }: SlideProps = $props();

	const BODY_MARKS: MarkSpec[] = [
		{ phrase: 'in connecting across differences.', tone: 'bold' }
	];

	/** Match Section 5 enter timing so fades/draws read on approach. */
	const REVEAL_AT = 0.35;
	const REVEAL_SPAN = 0.2;
	const revealLeadAt = REVEAL_AT;
	const revealHeadAt = REVEAL_AT + 0.04;
	const revealStatsAt = REVEAL_AT + 0.08;
	const revealSquiggleFrom = REVEAL_AT + 0.05;
	const revealSquiggleTo = REVEAL_AT + 0.36;
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	source={section.source}
	width="wide"
	animatePanel={false}
	progressMode="enter"
>
	{#snippet decor()}
		<div class="flourish flourish--tl">
			<DrawSquiggle
				drive="progress"
				shape="belongTl"
				stroke="#264C60"
				width="clamp(12rem, 26vw, 20rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
		<div class="flourish flourish--br">
			<DrawSquiggle
				drive="progress"
				shape="belongBr"
				stroke="#5D6844"
				width="clamp(14rem, 30vw, 23rem)"
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="belong"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-lead-at={revealLeadAt}
		style:--reveal-head-at={revealHeadAt}
		style:--reveal-stats-at={revealStatsAt}
	>
		<p class="belong__lead lead">
			<RichText text={section.body} marks={BODY_MARKS} />
		</p>

		{#if section.headline}
			<p class="belong__headline stat-title">{section.headline}</p>
		{/if}

		<div class="belong__pair">
			<div class="belong__stat">
				<StatCallout
					size="lg"
					layout="stack"
					align="center"
					labelAbove
					tone="olive"
					countUp
					value={section.stat_value}
					label={section.stat_label}
				/>
			</div>
			<div class="belong__stat belong__stat--second">
				<StatCallout
					size="lg"
					layout="stack"
					align="center"
					labelAbove
					tone="charcoal"
					countUp
					value={section.stat_value_secondary}
					label={section.stat_label_secondary}
				/>
			</div>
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
		top: clamp(4.5rem, 10vh, 7rem);
		left: 0;
	}

	.flourish--br {
		right: 0;
		bottom: clamp(10rem, 20vh, 3.5rem);
	}

	.belong {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: min(100%, 52rem);
		margin-inline: auto;
		--in-lead: clamp(0, (var(--p) - var(--reveal-lead-at)) / var(--reveal-span), 1);
		--in-head: clamp(0, (var(--p) - var(--reveal-head-at)) / var(--reveal-span), 1);
		--in-stats: clamp(0, (var(--p) - var(--reveal-stats-at)) / var(--reveal-span), 1);
	}

	.belong__lead,
	.belong__headline,
	.belong__pair {
		opacity: var(--reveal-o, 0);
		transform: translate3d(0, calc((1 - var(--reveal-o, 0)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	.belong__lead {
		margin: 0;
		max-width: 40rem;
		font-weight: var(--fw-regular);
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
		--reveal-o: var(--in-lead);
	}

	.belong__headline {
		--reveal-o: var(--in-head);
	}

	.belong__pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--space-7) var(--space-8);
		width: 100%;
		margin-top: var(--space-4);
		--reveal-o: var(--in-stats);
	}

	/* Labels stay charcoal; numbers keep their tone. */
	.belong__stat :global(.stat__label) {
		max-width: 16rem;
		margin-inline: auto;
		font-size: var(--fs-sm);
		font-weight: var(--fw-semibold);
		line-height: 1.35;
		color: var(--color-charcoal);
		text-align: center;
	}

	.belong__stat :global(.stat__value) {
		font-size: clamp(5.5rem, 2.5rem + 12vw, 11rem);
	}

	@media (max-width: 720px) {
		.belong__pair {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-7);
		}

		.belong__stat :global(.stat__value) {
			font-size: clamp(7.5rem, 36vw, 11rem);
		}

		.flourish--tl,
		.flourish--br {
			opacity: 0.7;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.belong__lead,
		.belong__headline,
		.belong__pair {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
