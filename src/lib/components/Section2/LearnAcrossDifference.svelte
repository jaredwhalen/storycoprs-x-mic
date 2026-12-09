<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import { bindCountUp, parseStatValue } from '#lib/countUp.ts';

	let { section, height }: SlideProps = $props();

	const LABEL_MARKS: MarkSpec[] = [{ phrase: 'with people different from them.', tone: 'bold' }];

	/** `--p` threshold where enter reveals begin. */
	const REVEAL_AT = 0.4;
	const REVEAL_SPAN = 0.22;

	const revealValueAt = REVEAL_AT;
	const revealLabelAt = REVEAL_AT + 0.05;
	const revealBodyAt = REVEAL_AT + 0.1;
	const revealRedSquiggleTo = REVEAL_AT + REVEAL_SPAN;
	const revealOliveSquiggleFrom = REVEAL_AT + 0.05;
	const revealOliveSquiggleTo = REVEAL_AT + 0.3;

	const statValue = $derived(section.stat_value ?? '');
	let animated = $state('');
	const shownValue = $derived(
		animated || `0${parseStatValue(statValue)?.suffix ?? ''}`
	);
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
		<div class="flourish flourish--tr">
			<DrawSquiggle
				drive="progress"
				shape="statSpiral"
				stroke="#A42F30"
				width="clamp(12rem, 28vw, 17.5rem)"
				from={revealValueAt}
				to={revealRedSquiggleTo}
			/>
		</div>
		<div class="flourish flourish--bl">
			<DrawSquiggle
				drive="progress"
				shape="statWave"
				stroke="#5D6844"
				width="clamp(14rem, 32vw, 21rem)"
				from={revealOliveSquiggleFrom}
				to={revealOliveSquiggleTo}
			/>
		</div>
	{/snippet}

	<div
		class="stat-slide"
		style:--reveal-at={revealValueAt}
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-label-at={revealLabelAt}
		style:--reveal-body-at={revealBodyAt}
	>
		{#if section.stat_value}
			<svg
				class="stat-slide__value"
				viewBox="0 0 750 300"
				width="100%"
				role="img"
				aria-label={section.stat_value}
				{@attach bindCountUp(statValue, (next) => (animated = next))}
			>
				<text
					x="0"
					y="255"
					textLength="750"
					lengthAdjust="spacingAndGlyphs"
					fill="currentColor"
					font-size="300"
					font-weight="700"
					font-family="Montserrat, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif"
					>{shownValue}</text
				>
			</svg>
		{/if}
		{#if section.stat_label}
			<p class="stat-slide__label">
				<RichText text={section.stat_label} marks={LABEL_MARKS} />
			</p>
		{/if}
		{#if section.body}
			<p class="stat-slide__body">
				<span class="highlight-lines">{section.body}</span>
			</p>
		{/if}
	</div>
</SectionShell>

<style>
	.flourish {
		position: absolute;
		pointer-events: none;
		z-index: 0;
	}

	.flourish--tr {
		top: clamp(3.5rem, 8vh, 6rem);
		right: 0;
	}

	.flourish--bl {
		bottom: clamp(2.5rem, 6vh, 4rem);
		left: 0;
	}

	/* 750px content column, centered on the slide. */
	.stat-slide {
		position: relative;
		z-index: 1;
		width: min(100%, 46.875rem); /* 750px */
		margin-inline: auto;
		text-align: left;
		/* Start reveals at --reveal-at, then stagger through the pin. */
		--in-value: clamp(0, (var(--p) - var(--reveal-at)) / var(--reveal-span), 1);
		--in-label: clamp(0, (var(--p) - var(--reveal-label-at)) / var(--reveal-span), 1);
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
	}

	.stat-slide__value,
	.stat-slide__label,
	.stat-slide__body {
		opacity: var(--reveal-o, 1);
		transform: translate3d(0, calc((1 - var(--reveal-o, 1)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	/* SVG textLength stretches the numeral edge-to-edge across the 750px column. */
	.stat-slide__value {
		display: block;
		width: 100%;
		height: auto;
		color: var(--color-charcoal);
		overflow: visible;
		--reveal-o: var(--in-value);
	}

	.stat-slide__label {
		margin: var(--space-4) 0 0;
		font-size: clamp(1.05rem, 0.9rem + 0.55vw, 1.375rem);
		font-weight: var(--fw-semibold);
		line-height: 1.35;
		text-align: left;
		--reveal-o: var(--in-label);
	}

	.stat-slide__body {
		margin: var(--space-4) 0 0;
		font-size: clamp(1rem, 0.9rem + 0.4vw, 1.25rem);
		line-height: 1.4;
		text-align: left;
		--reveal-o: var(--in-body);
	}

	@media (prefers-reduced-motion: reduce) {
		.stat-slide__value,
		.stat-slide__label,
		.stat-slide__body {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
