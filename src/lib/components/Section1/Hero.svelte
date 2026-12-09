<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import ScrollyStage from '#lib/components/shared/ScrollyStage.svelte';
	import type { HeroMedia, SlideProps } from '#lib/components/shared/slide.ts';
	import { type MarkSpec } from '#lib/content/rich.ts';

	let {
		section,
		height,
		media
	}: SlideProps & {
		media: HeroMedia;
	} = $props();

	/** Bold whatever count the copy states ("37 videos") so it tracks `copy.aml`. */
	const videoCountPhrase = $derived(section.body?.match(/\b\d+\s+videos\b/i)?.[0] ?? '37 videos');

	const HERO_MARKS: MarkSpec[] = $derived([
		{ phrase: videoCountPhrase, tone: 'bold' },
		{
			phrase:
				'help Americans see volunteering as an accessible and meaningful way to connect with people whose backgrounds and beliefs differ from their own.',
			tone: 'bold'
		}
	]);

	/** Match `.hero__fade` duration so copy/squiggles start after the veil clears. */
	const VEIL_DUR = 1.3;
</script>

<ScrollyStage id={section.slug} {height} class="hero" reveal="immediate">
	{#snippet backdrop()}
		<div class="hero__media" style:--poster="url({media.poster})">
			<video autoplay muted loop playsinline preload="metadata" poster={media.poster}>
				<source src={media.webm} type="video/webm" />
				<source src={media.mp4} type="video/mp4" />
			</video>
		</div>
		<div class="hero__overlay"></div>
	{/snippet}
	<div
		class="hero__fade"
		aria-hidden="true"
		style:--veil-dur="{VEIL_DUR}s"
	></div>
	<div class="hero__inner" style:--veil-dur="{VEIL_DUR}s">
		<div class="hero__copy">
			<DrawSquiggle class="hero__flourish" shape="cornerFrame" delay={VEIL_DUR} duration={1.2} />
			<h1 class="hero__title">{section.headline}</h1>
			{#if section.body}
				<p class="hero__body hero__body--first">
					<RichText text={section.body} marks={HERO_MARKS} />
				</p>
			{/if}
			{#if section.dek}
				<p class="hero__body hero__body--second">
					<RichText text={section.dek} marks={HERO_MARKS} />
				</p>
			{/if}
		</div>
		<DrawSquiggle
			class="hero__divider"
			shape="divider"
			width="100%"
			height="2.75rem"
			stretch
			delay={VEIL_DUR + 0.35}
			duration={1.4}
		/>
	</div>
</ScrollyStage>

<style>
	:global(.hero) {
		background: var(--color-charcoal);
		color: var(--color-white);
	}

	/*
	 * Nav overlays the hero; drop the panel's nav-height padding so
	 * justify-content: center optically centers in the full viewport.
	 */
	:global(.hero .stage__panel) {
		padding-top: 0;
	}

	.hero__media {
		position: absolute;
		inset: 0;
		background: var(--poster) center / cover no-repeat;
	}

	.hero__media video {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.hero__fade {
		position: absolute;
		inset: 0;
		z-index: 20;
		background: rgba(0, 0, 0, 0.92);
		pointer-events: none;
		animation: hero-fade-out var(--veil-dur, 1.3s) ease-out forwards;
	}

	.hero__overlay {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(to bottom, rgba(0, 0, 0, 0.7) 0%, transparent 30%),
			linear-gradient(to top, rgba(0, 0, 0, 0.65) 0%, transparent 34%),
			radial-gradient(
				ellipse 90% 80% at 50% 45%,
				rgba(0, 0, 0, 0.35) 0%,
				rgba(0, 0, 0, 0.55) 55%,
				rgba(0, 0, 0, 0.82) 100%
			);
	}

	.hero__inner {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--space-4);
		width: min(100%, calc(750px + 2 * var(--gutter)));
		margin-inline: auto;
		padding: var(--space-3) var(--gutter);
		text-align: left;
		z-index: 1;
	}

	.hero__copy {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
		/* Top pad only for the absolute corner flourish, not extra section offset. */
		padding: clamp(1.25rem, 2.5vw, 2rem) 0 0 clamp(1.5rem, 3vw, 2.75rem);
	}

	.hero__inner :global(.hero__flourish) {
		position: absolute;
		top: 0;
		left: 0;
		width: clamp(11rem, 22vw, 18rem);
		height: auto;
		pointer-events: none;
		z-index: 1;
		opacity: 1;
	}

	.hero__inner :global(.hero__divider) {
		margin-top: var(--space-1);
		max-width: 100%;
		opacity: 1;
	}

	.hero__title {
		font-size: clamp(1.75rem, 1.15rem + 2vw, 3rem);
		line-height: 1.18;
		max-width: 16em;
		text-shadow: 0 4px 4px rgba(0, 0, 0, 0.25);
	}

	.hero__body {
		font-size: clamp(1.05rem, 0.95rem + 0.4vw, 1.35rem);
		line-height: 1.5;
		max-width: 42rem;
		color: var(--color-cream);
		text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
	}

	.hero__body :global(strong) {
		color: var(--color-white);
	}

	.hero__title,
	.hero__body {
		animation: hero-rise 0.8s cubic-bezier(0.22, 0.8, 0.3, 1) both;
	}

	.hero__title {
		animation-delay: calc(var(--veil-dur, 1.3s) + 0.1s);
	}

	.hero__body--first {
		animation-delay: calc(var(--veil-dur, 1.3s) + 0.4s);
	}

	.hero__body--second {
		animation-delay: calc(var(--veil-dur, 1.3s) + 0.6s);
	}

	@keyframes hero-rise {
		from {
			opacity: 0;
			transform: translate3d(0, 1.25rem, 0);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}

	@keyframes hero-fade-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hero__fade {
			opacity: 0;
			animation: none;
		}

		.hero__media video {
			display: none;
		}

		.hero__title,
		.hero__body {
			animation: none;
		}
	}

	@media (max-height: 720px) {
		.hero__inner {
			gap: var(--space-3);
			padding-block: var(--space-3);
		}

		.hero__copy {
			gap: var(--space-3);
			padding: 1.35rem 0 0 1.35rem;
		}

		.hero__inner :global(.hero__flourish) {
			width: clamp(8rem, 16vw, 12rem);
		}

		.hero__title {
			font-size: clamp(1.45rem, 2.8vw, 2.25rem);
		}

		.hero__body {
			font-size: clamp(0.95rem, 1.4vw, 1.1rem);
		}
	}
</style>
