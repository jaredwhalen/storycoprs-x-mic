<script lang="ts">
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import { assetUrl } from '#lib/paths.ts';
	import type { QuoteFrameId } from '#lib/quoteFrames.ts';

	let { section, height }: SlideProps = $props();

	const INTRO_MARKS: MarkSpec[] = [{ phrase: 'what they could do next.', tone: 'bold' }];
	const BODY_MARKS: MarkSpec[] = [{ phrase: 'into real feeds', tone: 'bold' }];

	/** Underlined Amber (right), then rounded Kyle (left). */
	const FRAMES: QuoteFrameId[] = ['underlined', 'rounded'];
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	reveal="immediate"
>
	<div class="next">
		<p class="next__intro lead">
			<RichText text={section.headline} marks={INTRO_MARKS} />
		</p>

		<div class="next__quotes">
			<QuoteList quotes={section.quotes} frames={FRAMES} scrub="view" />
		</div>

		<div class="next__lockup">
			<p class="next__body lead">
				<RichText text={section.body} marks={BODY_MARKS} />
			</p>
			<svg
				class="next__photo"
				viewBox="0 0 348 351"
				xmlns="http://www.w3.org/2000/svg"
				role="img"
				aria-label="Hands holding a phone above a laptop keyboard"
			>
				<title>Hands holding a phone above a laptop keyboard</title>
				<defs>
					<clipPath id="next-phone-mask">
						<path
							d="M159.43 0.37095C249.43 -3.62905 329.43 24.3709 343.43 101.371C355.43 171.371 341.43 241.371 313.43 296.371C279.43 352.371 201.43 344.371 119.43 348.371C105.43 349.371 105.43 338.371 117.43 336.371C131.43 334.371 127.43 352.371 103.43 350.371C57.4297 346.371 15.4297 280.371 3.42968 224.371C-8.57032 164.371 11.4297 90.3709 55.4297 42.3709C91.4297 2.37095 121.43 1.37095 159.43 0.37095Z"
						/>
					</clipPath>
				</defs>
				<g clip-path="url(#next-phone-mask)">
					<image
						href={assetUrl('/media/section-14/phone.jpg')}
						width="348"
						height="351"
						preserveAspectRatio="xMidYMid slice"
					/>
				</g>
			</svg>
		</div>
	</div>
</SectionShell>

<style>
	.next {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
		padding-bottom: var(--space-8);
	}

	.next__intro {
		margin: 0 auto;
		max-width: 34rem;
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
	}

	.next__quotes {
		width: min(100%, 54rem);
		margin-inline: auto;
	}

	.next__lockup {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 16rem);
		align-items: center;
		gap: var(--space-6) var(--space-7);
		width: min(100%, 54rem);
		margin-inline: auto;
		padding-top: var(--space-4);
	}

	.next__body {
		margin: 0;
		max-width: 28rem;
		text-wrap: pretty;
		line-height: 1.55;
	}

	/* Figma pebble mask via SVG clipPath (viewBox 348×351). */
	.next__photo {
		display: block;
		width: 100%;
		max-width: 16rem;
		aspect-ratio: 348 / 351;
		margin-inline: auto;
		overflow: hidden;
	}

	@media (max-width: 720px) {
		.next__lockup {
			grid-template-columns: minmax(0, 1fr);
			justify-items: center;
		}

		.next__body {
			max-width: 36rem;
			text-align: left;
			justify-self: stretch;
		}

		.next__photo {
			max-width: min(100%, 22.5rem);
		}
	}
</style>
