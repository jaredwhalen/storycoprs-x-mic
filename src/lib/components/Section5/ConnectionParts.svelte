<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import StatCallout from '#lib/components/shared/StatCallout.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import { type MarkSpec } from '#lib/content/rich.ts';

	let { section, height, divider }: SlideProps = $props();

	const PARTS_MARKS: MarkSpec[] = [
		{ phrase: 'a sense of shared responsibility', tone: 'charcoal' },
		{ phrase: 'opportunities to meet', tone: 'oxblood' },
		{ phrase: 'feeling part of a community', tone: 'olive' }
	];

	/**
	 * Enter-mode `--p` is already ~0.4–0.6 when the slide pins.
	 * Start reveals around there so the fade/draw are visible on approach.
	 */
	const REVEAL_AT = 0.35;
	const REVEAL_SPAN = 0.2;
	const revealLeadAt = REVEAL_AT;
	const revealFirstAt = REVEAL_AT + 0.06;
	const revealSecondAt = REVEAL_AT + 0.12;
	const revealSquiggleFrom = REVEAL_AT + 0.08;
	const revealSquiggleTo = REVEAL_AT + 0.38;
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
	<div
		class="parts"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-lead-at={revealLeadAt}
		style:--reveal-first-at={revealFirstAt}
		style:--reveal-second-at={revealSecondAt}
	>
		<p class="parts__lead lead">
			<RichText text={section.body} marks={PARTS_MARKS} />
		</p>

		<div class="parts__stats">
			<div class="parts__stat">
				<StatCallout
					size="lg"
					layout="row"
					tone="charcoal"
					countUp
					value={section.stat_value}
					label={section.stat_label}
				/>
			</div>
			<div class="parts__stat parts__stat--second">
				<StatCallout
					size="lg"
					layout="row"
					tone="oxblood"
					countUp
					value={section.stat_value_secondary}
					label={section.stat_label_secondary}
				/>
			</div>
		</div>

		<div class="parts__squiggle" aria-hidden="true">
			<DrawSquiggle
				drive="progress"
				shape="singleTeardrop"
				stroke="#5D6844"
				width="min(100%, 42rem)"
				height="3.25rem"
				stretch
				from={revealSquiggleFrom}
				to={revealSquiggleTo}
			/>
		</div>
	</div>
</SectionShell>

<style>
	.parts {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-7);
		width: min(100%, 46.875rem);
		margin-inline: auto;
		--in-lead: clamp(0, (var(--p) - var(--reveal-lead-at)) / var(--reveal-span), 1);
		--in-first: clamp(0, (var(--p) - var(--reveal-first-at)) / var(--reveal-span), 1);
		--in-second: clamp(0, (var(--p) - var(--reveal-second-at)) / var(--reveal-span), 1);
	}

	.parts__lead,
	.parts__stat {
		opacity: var(--reveal-o, 0);
		transform: translate3d(0, calc((1 - var(--reveal-o, 0)) * 1.5rem), 0);
		will-change: opacity, transform;
	}

	.parts__lead {
		margin: 0;
		font-weight: var(--fw-regular);
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
		--reveal-o: var(--in-lead);
	}

	.parts__stats {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
	}

	.parts__stat {
		--reveal-o: var(--in-first);
	}

	.parts__stat--second {
		--reveal-o: var(--in-second);
	}

	.parts__squiggle {
		display: flex;
		justify-content: center;
		width: 100%;
		margin-top: var(--space-2);
	}

	@media (max-width: 720px) {
		/* Mobile uses SquiggleDivider between slides instead. */
		.parts__squiggle {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.parts__lead,
		.parts__stat {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>