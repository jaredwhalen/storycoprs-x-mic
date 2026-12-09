<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import { tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { Quote as QuoteIcon } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import QuoteBubble from './QuoteBubble.svelte';

	let {
		quotes = [],
		/** Milliseconds between quote advances. */
		interval = 6500,
		/**
		 * Optional override. When omitted, QuoteBubble colors from Uncertain/Obstructed
		 * (or other typology) in the quote attribution.
		 */
		color,
		/**
		 * `corner`: absolute bottom-right of the current slide.
		 * `inline`: flows with parent layout.
		 */
		placement = 'corner',
		/** Pause autoplay while hovered / focused. */
		pauseOnHover = true
	}: {
		quotes?: Quote[];
		interval?: number;
		color?: string;
		placement?: 'corner' | 'inline';
		pauseOnHover?: boolean;
	} = $props();

	const FADE_MS = 320;
	const HEIGHT_MS = 420;
	const AUTO_CLOSE_MS = 4500;
	const PANEL_ID = 'cycling-quote-panel';

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const isMobile = new MediaQuery('(max-width: 720px)');

	const mobileCorner = $derived(placement === 'corner' && isMobile.current);

	let expanded = $state(false);
	let rootEl: HTMLDivElement | undefined = $state();
	let idleTimer: ReturnType<typeof setTimeout> | undefined;

	let displayIndex = $state(0);
	let paused = $state(false);
	let transitioning = $state(false);
	let contentOpacity = $state(1);
	let shellHeight: number | null = $state(null);
	let shellEl: HTMLDivElement | undefined = $state();
	let probeEl: HTMLDivElement | undefined = $state();

	const safeIndex = $derived(quotes.length === 0 ? 0 : displayIndex % quotes.length);
	const displayQuote = $derived(quotes[safeIndex] ?? quotes[0]);
	const nextQuote = $derived(
		quotes.length < 2 ? undefined : quotes[(safeIndex + 1) % quotes.length]
	);
	const animate = $derived(!reducedMotion.current);
	const autoplayPaused = $derived(
		paused || (mobileCorner && !expanded)
	);

	function closePanel() {
		expanded = false;
	}

	function togglePanel() {
		expanded = !expanded;
	}

	function bumpIdleTimer() {
		if (idleTimer !== undefined) window.clearTimeout(idleTimer);
		if (!expanded) return;
		idleTimer = window.setTimeout(() => {
			expanded = false;
		}, AUTO_CLOSE_MS);
	}

	$effect(() => {
		if (!expanded || !mobileCorner) {
			if (idleTimer !== undefined) {
				window.clearTimeout(idleTimer);
				idleTimer = undefined;
			}
			return;
		}

		bumpIdleTimer();

		const onPointerDown = (event: PointerEvent) => {
			const target = event.target;
			if (rootEl && target instanceof Node && !rootEl.contains(target)) {
				closePanel();
			}
		};

		const onScroll = () => {
			closePanel();
		};

		window.addEventListener('pointerdown', onPointerDown, true);
		window.addEventListener('scroll', onScroll, { passive: true });

		return () => {
			if (idleTimer !== undefined) {
				window.clearTimeout(idleTimer);
				idleTimer = undefined;
			}
			window.removeEventListener('pointerdown', onPointerDown, true);
			window.removeEventListener('scroll', onScroll);
		};
	});

	function sleep(ms: number) {
		return new Promise<void>((resolve) => {
			window.setTimeout(resolve, ms);
		});
	}

	async function advance() {
		if (quotes.length < 2 || transitioning) return;

		const nextIndex = (safeIndex + 1) % quotes.length;

		if (!animate) {
			displayIndex = nextIndex;
			contentOpacity = 1;
			shellHeight = null;
			return;
		}

		transitioning = true;
		shellHeight = shellEl?.offsetHeight ?? 0;

		// Fade copy only — marks + underline stay put.
		contentOpacity = 0;
		await sleep(FADE_MS);

		// Probe already mirrors the upcoming quote at this width.
		await tick();
		const toHeight = probeEl?.offsetHeight ?? shellHeight;

		displayIndex = nextIndex;
		await tick();

		// Reflow so the locked height is the transition start before we change it.
		void shellEl?.offsetHeight;
		shellHeight = toHeight;
		contentOpacity = 1;

		await sleep(Math.max(FADE_MS, HEIGHT_MS));
		shellHeight = null;
		transitioning = false;
	}

	$effect(() => {
		if (quotes.length < 2 || autoplayPaused) return;
		const id = window.setInterval(() => {
			void advance();
		}, interval);
		return () => window.clearInterval(id);
	});
</script>

{#if displayQuote}
	<div
		bind:this={rootEl}
		class={[
			'cycling-quote',
			placement === 'corner' && 'cycling-quote--corner',
			mobileCorner && 'cycling-quote--mobile-chip',
			mobileCorner && expanded && 'cycling-quote--expanded'
		]}
		role="region"
		aria-roledescription="carousel"
		aria-label="Cycling focus group quotes"
		aria-live="polite"
		onmouseenter={() => pauseOnHover && !mobileCorner && (paused = true)}
		onmouseleave={() => !mobileCorner && (paused = false)}
		onfocusin={() => pauseOnHover && !mobileCorner && (paused = true)}
		onfocusout={() => !mobileCorner && (paused = false)}
	>
		{#if mobileCorner}
			<button
				type="button"
				class="cycling-quote__chip"
				aria-expanded={expanded}
				aria-controls={PANEL_ID}
				aria-label={expanded ? 'Hide quote' : 'Show quote'}
				onclick={togglePanel}
				onpointerdown={(e) => e.stopPropagation()}
			>
				<QuoteIcon size={18} strokeWidth={2.25} aria-hidden="true" />
			</button>

			{#if expanded}
				<div
					id={PANEL_ID}
					class="cycling-quote__popover"
					role="region"
					aria-label="Focus group quote"
					onpointerdown={() => bumpIdleTimer()}
					transition:fade={{ duration: reducedMotion.current ? 0 : 180 }}
				>
					<div
						bind:this={shellEl}
						class={[
							'cycling-quote__shell',
							animate && 'cycling-quote__shell--animate',
							transitioning && 'cycling-quote__shell--hold'
						]}
						style:height={shellHeight == null ? 'auto' : `${shellHeight}px`}
						style:--quote-opacity={contentOpacity}
						style:--fade-ms="{FADE_MS}ms"
						style:--height-ms="{HEIGHT_MS}ms"
					>
						<div class="cycling-quote__fill">
							<QuoteBubble quote={displayQuote} {color} frame="underlined" />
						</div>
					</div>
				</div>
			{/if}
		{:else}
			<div
				bind:this={shellEl}
				class={[
					'cycling-quote__shell',
					animate && 'cycling-quote__shell--animate',
					transitioning && 'cycling-quote__shell--hold'
				]}
				style:height={shellHeight == null ? 'auto' : `${shellHeight}px`}
				style:--quote-opacity={contentOpacity}
				style:--fade-ms="{FADE_MS}ms"
				style:--height-ms="{HEIGHT_MS}ms"
			>
				<div class="cycling-quote__fill">
					<QuoteBubble quote={displayQuote} {color} frame="underlined" />
				</div>
			</div>
		{/if}

		{#if nextQuote}
			<div class="cycling-quote__probe" bind:this={probeEl} aria-hidden="true">
				<QuoteBubble quote={nextQuote} {color} frame="underlined" />
			</div>
		{/if}
	</div>
{/if}

<style>
	.cycling-quote {
		position: relative;
		width: min(100%, 22rem);
	}

	/* Anchored to the sticky slide frame — not the viewport. */
	.cycling-quote--corner {
		position: absolute;
		right: clamp(0.85rem, 3vw, 2.5rem);
		bottom: clamp(1rem, 3.5vh, 2rem);
		z-index: 3;
		width: min(22rem, calc(100% - 2rem));
		pointer-events: auto;
	}

	.cycling-quote--mobile-chip {
		right: max(0.75rem, env(safe-area-inset-right, 0px));
		bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
		width: auto;
		z-index: 4;
	}

	.cycling-quote__chip {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.65rem;
		height: 2.65rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		cursor: pointer;
		color: var(--color-charcoal);
		background: var(--color-cream);
		box-shadow: 0 0.25rem 1.25rem rgba(22, 20, 18, 0.18);
		transition:
			transform 180ms ease,
			box-shadow 180ms ease;
	}

	.cycling-quote__chip:focus-visible {
		outline: 2px solid var(--color-oxblood, #6b1f2a);
		outline-offset: 2px;
	}

	.cycling-quote--mobile-chip.cycling-quote--expanded .cycling-quote__chip,
	.cycling-quote__chip:active {
		transform: scale(0.96);
	}

	.cycling-quote__popover {
		position: absolute;
		right: 0;
		bottom: calc(100% + 0.55rem);
		z-index: 1;
		width: max-content;
		max-width: min(18rem, calc(50vw - 0.75rem));
		padding: 0.55rem 0.65rem;
		border-radius: 0.65rem;
		background: var(--color-cream);
		box-shadow: 0 0.35rem 1.5rem rgba(22, 20, 18, 0.16);
	}

	.cycling-quote__shell {
		position: relative;
		width: 100%;
	}

	/*
	 * During resize, stretch the bubble to the shell so the underline stays
	 * planted at the bottom and the quote marks ride the top edge.
	 */
	.cycling-quote__shell--hold {
		overflow: hidden;
	}

	.cycling-quote__shell--hold .cycling-quote__fill {
		height: 100%;
	}

	.cycling-quote__shell--hold :global(.bubble) {
		height: 100%;
		box-sizing: border-box;
	}

	.cycling-quote__shell--animate {
		transition: height var(--height-ms) ease;
	}

	.cycling-quote__fill {
		width: 100%;
	}

	/* Fade copy only — marks + underline never flash. */
	.cycling-quote__shell--animate :global(.bubble__text),
	.cycling-quote__shell--animate :global(.bubble__who) {
		opacity: var(--quote-opacity, 1);
		transition: opacity var(--fade-ms) ease;
	}

	.cycling-quote__probe {
		position: absolute;
		visibility: hidden;
		pointer-events: none;
		inset: 0 auto auto 0;
		width: min(18rem, calc(50vw - 0.75rem));
		height: auto;
		overflow: hidden;
		z-index: -1;
	}

	@media (prefers-reduced-motion: reduce) {
		.cycling-quote__chip {
			transition: none;
		}
	}
</style>