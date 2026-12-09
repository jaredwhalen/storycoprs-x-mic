<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import { assetUrl } from '#lib/paths.ts';
	import type { QuoteFrameId } from '#lib/quoteFrames.ts';

	let { section, height }: SlideProps = $props();

	const HEAD_MARKS: MarkSpec[] = [
		{ phrase: 'could begin with something small and familiar.', tone: 'bold' }
	];

	/** Underlined featured center, then open / close support bubbles. */
	const FRAMES: QuoteFrameId[] = ['underlined', 'organic', 'rounded'];
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	reveal="immediate"
>
	<div class="audrey">
		<div class="audrey__divider" aria-hidden="true">
			<DrawSquiggle
				drive="instant"
				shape="singleTeardrop"
				stroke="var(--color-oxblood)"
				width="min(100%, 48rem)"
				height="2.75rem"
				stretch
				duration={1.1}
			/>
		</div>

		<div class="audrey__lockup">
			<p class="audrey__dek lead">
				<RichText text={section.headline} marks={HEAD_MARKS} />
			</p>
			<svg
				class="audrey__photo"
				viewBox="0 0 348 351"
				xmlns="http://www.w3.org/2000/svg"
				role="img"
				aria-label="Neighbors planting a small tree together"
			>
				<title>Neighbors planting a small tree together</title>
				<defs>
					<clipPath id="audrey-pebble-mask">
						<path
							d="M159.43 0.37095C249.43 -3.62905 329.43 24.3709 343.43 101.371C355.43 171.371 341.43 241.371 313.43 296.371C279.43 352.371 201.43 344.371 119.43 348.371C105.43 349.371 105.43 338.371 117.43 336.371C131.43 334.371 127.43 352.371 103.43 350.371C57.4297 346.371 15.4297 280.371 3.42968 224.371C-8.57032 164.371 11.4297 90.3709 55.4297 42.3709C91.4297 2.37095 121.43 1.37095 159.43 0.37095Z"
						/>
					</clipPath>
				</defs>
				<image
					href={assetUrl('/media/section-12/planting.jpg')}
					width="348"
					height="351"
					preserveAspectRatio="xMidYMid slice"
					clip-path="url(#audrey-pebble-mask)"
				/>
			</svg>
		</div>

		<div class="audrey__quotes">
			<QuoteList quotes={section.quotes} frames={FRAMES} scrub="view" />
		</div>
	</div>
</SectionShell>

<style>
	.audrey {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
		padding-bottom: var(--space-8);
	}

	.audrey__divider {
		display: flex;
		justify-content: center;
		width: min(100%, var(--column));
		margin-inline: auto;
		min-height: 2.75rem;
	}

	.audrey__lockup {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 18rem);
		align-items: center;
		gap: var(--space-6) var(--space-7);
		width: min(100%, 54rem);
		margin-inline: auto;
	}

	.audrey__dek {
		margin: 0;
		max-width: 28rem;
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
	}

	/* Figma pebble mask via SVG clipPath (viewBox 348×351). */
	.audrey__photo {
		display: block;
		width: 100%;
		max-width: 17rem;
		aspect-ratio: 348 / 351;
		margin-inline: auto;
		overflow: hidden;
	}

	.audrey__quotes {
		width: min(100%, 54rem);
		margin-inline: auto;
	}

	@media (max-width: 720px) {
		.audrey__lockup {
			grid-template-columns: minmax(0, 1fr);
			justify-items: center;
		}

		.audrey__dek {
			max-width: 36rem;
			justify-self: stretch;
		}

		.audrey__photo {
			max-width: min(100%, 22.5rem);
		}
	}
</style>
