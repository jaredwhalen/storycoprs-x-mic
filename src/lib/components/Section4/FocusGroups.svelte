<script lang="ts">
	import { CHIPS_LANDED_AT, typologyBridge } from '#lib/bridge.svelte.ts';
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import TypologyChip from '#lib/components/shared/TypologyChip.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import { assetUrl } from '#lib/paths.ts';

	let { section, height }: SlideProps = $props();

	const BODY_MARKS: MarkSpec[] = [
		{ phrase: 'as a way to build meaningful connections across differences', tone: 'bold' }
	];

	/** Draw the top wave once the typology chips have finished landing. */
	const chipsLanded = $derived(typologyBridge.p >= CHIPS_LANDED_AT);
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	reveal="immediate"
>
	<div class="focus">
		<div class="focus__wave" aria-hidden="true">
			{#if chipsLanded}
				<DrawSquiggle
					drive="instant"
					shape="waveTop"
					stroke="#264C60"
					width="min(100%, 48rem)"
					height="1.65rem"
					stretch
					duration={1.1}
				/>
			{/if}
		</div>

		<h2 class="focus__title">
			<span class="focus__title-text">Our focus: the</span>
			<TypologyChip id="uncertain" label="Uncertain" icon="/media/typology/Uncertain.svg" />
			<span class="focus__title-text">and the</span>
			<TypologyChip id="obstructed" label="Obstructed" icon="/media/typology/Obstructed.svg" />
		</h2>

		<div class="focus__intro">
			<div class="focus__split">
				<p class="focus__body lead">
					<RichText text={section.body} marks={BODY_MARKS} />
				</p>
				{#if section.background}
					<img
						class="focus__blob"
						src={assetUrl('/media/figma/decor/focus-groups-blob.png')}
						width="698"
						height="706"
						alt="Participants seated in a circle during a focus group conversation"
						loading="lazy"
					/>
				{/if}
			</div>
		</div>

		<div class="focus__quotes">
			<QuoteList quotes={section.quotes} interleave scrub="view" />
		</div>
	</div>
</SectionShell>

<style>
	.focus {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
	}

	.focus__wave {
		display: flex;
		justify-content: center;
		width: min(100%, var(--column));
		margin-inline: auto;
		min-height: 1.65rem;
	}

	.focus__title {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.45rem 0.55rem;
		width: min(100%, var(--column));
		margin: 0 auto;
		font-size: var(--fs-h2);
		font-weight: var(--fw-bold);
		line-height: 1.35;
		text-align: center;
	}

	.focus__title-text {
		white-space: nowrap;
	}

	/* Invisible until morph lands; still laid out so bridge can measure. */
	.focus__title :global([data-chip-id]) {
		opacity: var(--bridge-chip-o, 0);
	}

	.focus__intro {
		opacity: var(--bridge-drop, 0);
		transform: translate3d(0, calc((1 - var(--bridge-drop, 0)) * 1.75rem), 0);
		will-change: opacity, transform;
	}

	.focus__split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
		align-items: center;
		gap: var(--space-7);
		width: min(100%, 56rem);
		margin-inline: auto;
	}

	.focus__body {
		margin: 0;
		text-wrap: pretty;
	}

	/* Organic stadium / pebble crop from Figma. */
	.focus__blob {
		display: block;
		width: 100%;
		height: auto;
		object-fit: cover;
		border-radius: 48% / 42%;
	}

	.focus__quotes {
		width: min(100%, 54rem);
		margin-inline: auto;
		padding-bottom: var(--space-8);
	}

	@media (max-width: 720px) {
		.focus__split {
			grid-template-columns: minmax(0, 1fr);
		}

		.focus__blob {
			max-width: 18rem;
			margin-inline: auto;
			border-radius: 46% / 40%;
		}

		.focus__title {
			font-size: clamp(1.35rem, 1rem + 1.5vw, 2rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.focus__title :global([data-chip-id]),
		.focus__intro {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
