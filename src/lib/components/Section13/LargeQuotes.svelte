<script lang="ts">
	import QuoteList from '#lib/components/shared/QuoteList.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import type { QuoteFrameId } from '#lib/quoteFrames.ts';

	let { section, height }: SlideProps = $props();

	const HEAD_MARKS: MarkSpec[] = [
		{ phrase: 'appreciating stories that showed people helping one another.', tone: 'bold' }
	];

	/** Open marks on the left bubble; closing marks on the right. */
	const FRAMES: QuoteFrameId[] = ['organic', 'rounded'];
</script>

<SectionShell
	slug={section.slug}
	{height}
	width="wide"
	source={section.source}
	animatePanel={false}
	reveal="immediate"
>
	<div class="large">
		<p class="large__dek lead">
			<RichText text={section.headline} marks={HEAD_MARKS} />
		</p>

		<div class="large__quotes">
			<QuoteList quotes={section.quotes} frames={FRAMES} scrub="view" />
		</div>
	</div>
</SectionShell>

<style>
	.large {
		display: flex;
		flex-direction: column;
		gap: var(--space-7);
		width: 100%;
		padding-block: var(--space-6) var(--space-8);
	}

	.large__dek {
		margin: 0 auto;
		max-width: 40rem;
		text-align: left;
		text-wrap: pretty;
		line-height: 1.55;
	}

	.large__quotes {
		width: min(100%, 54rem);
		margin-inline: auto;
	}
</style>
