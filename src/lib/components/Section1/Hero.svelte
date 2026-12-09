<script lang="ts">
	import DrawSquiggle from '#lib/components/shared/DrawSquiggle.svelte';
	import RichText from '#lib/components/shared/RichText.svelte';
	import ScrollyStage from '#lib/components/shared/ScrollyStage.svelte';
	import type { HeroMedia, SlideProps } from '#lib/components/shared/slide.ts';

	let {
		section,
		height,
		media
	}: SlideProps & {
		media: HeroMedia;
	} = $props();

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
					<RichText text={section.body} />
				</p>
			{/if}
			{#if section.dek}
				<p class="hero__body hero__body--second">
					<RichText text={section.dek} />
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
	<div
		class="hero__scroll-cue"
		aria-hidden="true"
		style:--veil-dur="{VEIL_DUR}s"
	>
		<span class="hero__scroll-cue-label">Scroll down</span>
		<svg
			class="hero__scroll-cue-arrow"
			width="20"
			height="20"
			viewBox="0 0 20 20"
			fill="none"
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
		>
			<path
				d="M5 7.5L10 12.5L15 7.5"
				stroke="currentColor"
				stroke-width="1.75"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
		</svg>
	</div>
</ScrollyStage>

<style>
	:global(.hero) {
		background: var(--color-charcoal);
		color: var(--color-white);
	}

	/*
	 * Fixed nav sits in its own slot above the hero — no extra panel pad.
	 * Viewport height (minus nav) is set on `.stage--immediate.hero` in ScrollyStage
	 * so it beats the generic 100dvh floor.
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

	.hero__scroll-cue {
		position: absolute;
		left: 50%;
		bottom: calc(clamp(1rem, 3.5vh, 2.25rem) + env(safe-area-inset-bottom, 0px));
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		color: color-mix(in srgb, var(--color-cream) 88%, transparent);
		pointer-events: none;
		transform: translate3d(-50%, 0, 0);
		animation: hero-scroll-enter 0.85s cubic-bezier(0.22, 0.8, 0.3, 1)
			calc(var(--veil-dur, 1.3s) + 0.9s) both;
	}

	.hero__scroll-cue-label {
		font-size: 0.6875rem;
		font-weight: var(--fw-semibold);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		line-height: 1;
		text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
	}

	.hero__scroll-cue-arrow {
		display: block;
		width: 1.15rem;
		height: 1.15rem;
		opacity: 0.9;
		animation: hero-scroll-bob 2.4s ease-in-out calc(var(--veil-dur, 1.3s) + 1.75s) infinite;
	}

	@keyframes hero-scroll-enter {
		from {
			opacity: 0;
			transform: translate3d(-50%, 0.75rem, 0);
		}
		to {
			opacity: 1;
			transform: translate3d(-50%, 0, 0);
		}
	}

	@keyframes hero-scroll-bob {
		0%,
		100% {
			transform: translate3d(0, 0, 0);
		}
		50% {
			transform: translate3d(0, 0.4rem, 0);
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

		.hero__scroll-cue {
			animation: hero-scroll-enter-reduced 0.85s ease-out calc(var(--veil-dur, 1.3s) + 0.9s) both;
		}

		.hero__scroll-cue-arrow {
			animation: none;
		}
	}

	@keyframes hero-scroll-enter-reduced {
		from {
			opacity: 0;
			transform: translate3d(-50%, 0, 0);
		}
		to {
			opacity: 0.85;
			transform: translate3d(-50%, 0, 0);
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

		.hero__scroll-cue {
			bottom: calc(0.65rem + env(safe-area-inset-bottom, 0px));
			gap: 0.25rem;
			opacity: 0.72;
		}

		.hero__scroll-cue-label {
			font-size: 0.625rem;
			letter-spacing: 0.12em;
		}

		.hero__scroll-cue-arrow {
			width: 1rem;
			height: 1rem;
		}
	}
</style>
