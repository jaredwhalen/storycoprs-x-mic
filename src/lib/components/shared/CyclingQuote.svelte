<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import { tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { ChevronDown, Quote as QuoteIcon } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';
	import { overlapsMainContent } from '#lib/cornerOverlap.ts';
	import QuoteBubble from './QuoteBubble.svelte';

	const STAGE_VISIBILITY = 0.12;

	function stagePinVisible(el: HTMLElement, vh: number): number {
		const pin = el.querySelector<HTMLElement>('.stage__pin') ?? el;
		const r = pin.getBoundingClientRect();
		return Math.min(r.bottom, vh) - Math.max(r.top, 0);
	}

	/** True when this instance’s host stage is the most visible on screen (FixedSource-style). */
	function hostStageIsActive(host: HTMLElement | undefined, vh: number): boolean {
		if (!host || vh <= 0 || typeof document === 'undefined') return false;

		const stages = document.querySelectorAll<HTMLElement>('.stage');
		let best: HTMLElement | null = null;
		let bestVisible = 0;

		for (const el of stages) {
			const visible = stagePinVisible(el, vh);
			if (visible > bestVisible) {
				bestVisible = visible;
				best = el;
			}
		}

		if (!best || bestVisible < vh * STAGE_VISIBILITY) return false;
		return best === host;
	}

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

	const FADE_MS = 200;
	const HEIGHT_MS = 260;
	const AUTO_CLOSE_MS = 4500;
	const PANEL_ID = 'cycling-quote-panel';

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const isMobile = new MediaQuery('(max-width: 720px)');

	const mobileCorner = $derived(placement === 'corner' && isMobile.current);

	let expanded = $state(false);
	let overlaps = $state(false);
	let rootEl: HTMLDivElement | undefined = $state();
	let footprintEl: HTMLDivElement | undefined = $state();

	const hostStage = $derived(rootEl?.closest<HTMLElement>('.stage, .shell') ?? undefined);

	const stageActive = $derived.by(() => {
		if (placement !== 'corner') return true;
		void scrollY.current;
		void innerHeight.current;
		const vh = innerHeight.current ?? 0;
		return hostStageIsActive(hostStage, vh);
	});

	const desktopChip = $derived(
		placement === 'corner' && !isMobile.current && overlaps && stageActive
	);
	const useChip = $derived(mobileCorner || desktopChip);
	const showMobileChip = $derived(mobileCorner && stageActive);

	let idleTimer: ReturnType<typeof setTimeout> | undefined;

	let displayIndex = $state(0);
	let paused = $state(false);
	let transitioning = $state(false);
	let contentOpacity = $state(1);
	let shellHeight: number | null = $state(null);
	let shellEl: HTMLDivElement | undefined = $state();
	let probeEl: HTMLDivElement | undefined = $state();
	/** 0→1 progress through the current autoplay interval (pie timer). */
	let timerProgress = $state(0);

	const safeIndex = $derived(quotes.length === 0 ? 0 : displayIndex % quotes.length);
	const displayQuote = $derived(quotes[safeIndex] ?? quotes[0]);
	const nextQuote = $derived(
		quotes.length < 2 ? undefined : quotes[(safeIndex + 1) % quotes.length]
	);
	const animate = $derived(!reducedMotion.current);
	const chipCollapsed = $derived(useChip && !expanded);
	const autoplayPaused = $derived(paused || chipCollapsed || (mobileCorner && !stageActive));
	const showTimer = $derived(quotes.length >= 2 && !chipCollapsed);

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
		if (useChip && !stageActive) {
			expanded = false;
		}
	});

	/** Desktop corner: collapse to icon when the bubble would cover stage content. */
	$effect(() => {
		if (placement !== 'corner' || isMobile.current || !displayQuote) {
			overlaps = false;
			return;
		}

		void scrollY.current;
		void innerHeight.current;
		const host = hostStage;

		let cancelled = false;
		const check = () => {
			if (cancelled) return;
			overlaps = overlapsMainContent(footprintEl, host);
		};

		void tick().then(check);

		const ro =
			typeof ResizeObserver !== 'undefined'
				? new ResizeObserver(() => {
						check();
					})
				: null;
		if (footprintEl) ro?.observe(footprintEl);
		if (host) {
			ro?.observe(host);
			for (const chart of host.querySelectorAll<HTMLElement>('[class*="__chart"], .chart')) {
				ro?.observe(chart);
			}
		}

		window.addEventListener('resize', check);

		return () => {
			cancelled = true;
			ro?.disconnect();
			window.removeEventListener('resize', check);
		};
	});

	$effect(() => {
		if (!expanded || !showMobileChip) {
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
		if (quotes.length < 2 || autoplayPaused) {
			if (quotes.length < 2) timerProgress = 0;
			return;
		}

		let cancelled = false;
		let start = performance.now();
		let raf = 0;

		const loop = (now: number) => {
			if (cancelled) return;
			const t = Math.min(1, (now - start) / interval);
			timerProgress = t;
			if (t < 1) {
				raf = requestAnimationFrame(loop);
				return;
			}
			void advance().finally(() => {
				if (cancelled) return;
				start = performance.now();
				timerProgress = 0;
				raf = requestAnimationFrame(loop);
			});
		};

		raf = requestAnimationFrame(loop);
		return () => {
			cancelled = true;
			cancelAnimationFrame(raf);
		};
	});
</script>

{#snippet timer()}
	{#if showTimer}
		<span
			class="cycling-quote__timer"
			style:--timer={timerProgress}
			aria-hidden="true"
		></span>
	{/if}
{/snippet}

{#snippet quoteShell()}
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
		{@render timer()}
		<div class="cycling-quote__fill">
			<QuoteBubble quote={displayQuote} {color} frame="underlined" />
		</div>
	</div>
{/snippet}

{#if displayQuote}
	<div
		bind:this={rootEl}
		class={[
			'cycling-quote',
			placement === 'corner' && 'cycling-quote--corner',
			useChip && 'cycling-quote--chip',
			showMobileChip && 'cycling-quote--mobile-chip',
			desktopChip && 'cycling-quote--desktop-chip',
			useChip && expanded && 'cycling-quote--expanded'
		]}
		role="region"
		aria-roledescription="carousel"
		aria-label="Cycling focus group quotes"
		aria-live="polite"
		onmouseenter={() => pauseOnHover && !chipCollapsed && (paused = true)}
		onmouseleave={() => !chipCollapsed && (paused = false)}
		onfocusin={() => pauseOnHover && !chipCollapsed && (paused = true)}
		onfocusout={() => !chipCollapsed && (paused = false)}
	>
		{#if placement === 'corner' && !isMobile.current}
			<div class="cycling-quote__footprint" bind:this={footprintEl} aria-hidden="true">
				<QuoteBubble quote={displayQuote} {color} frame="underlined" />
			</div>
		{/if}

		{#if useChip && !expanded && (showMobileChip || desktopChip)}
			<button
				type="button"
				class="cycling-quote__chip"
				aria-expanded="false"
				aria-controls={PANEL_ID}
				aria-label="Show quote"
				onclick={togglePanel}
				onpointerdown={(e) => e.stopPropagation()}
			>
				<QuoteIcon size={18} strokeWidth={2.25} aria-hidden="true" />
			</button>
		{:else if showMobileChip && expanded}
			<button
				type="button"
				class="cycling-quote__chip"
				aria-expanded="true"
				aria-controls={PANEL_ID}
				aria-label="Hide quote"
				onclick={togglePanel}
				onpointerdown={(e) => e.stopPropagation()}
			>
				<QuoteIcon size={18} strokeWidth={2.25} aria-hidden="true" />
			</button>

			<div
				id={PANEL_ID}
				class="cycling-quote__popover"
				role="region"
				aria-label="Focus group quote"
				onpointerdown={() => bumpIdleTimer()}
				transition:fade={{ duration: reducedMotion.current ? 0 : 180 }}
			>
				{@render quoteShell()}
			</div>
		{:else if desktopChip && expanded}
			<div
				id={PANEL_ID}
				class="cycling-quote__desktop-open"
				role="region"
				aria-label="Focus group quote"
			>
				<button
					type="button"
					class="cycling-quote__close"
					aria-label="Hide quote"
					onclick={closePanel}
				>
					<ChevronDown size={18} strokeWidth={2.25} aria-hidden="true" />
				</button>
				{@render quoteShell()}
			</div>
		{:else if !chipCollapsed}
			{@render quoteShell()}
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
		right: clamp(0.6rem, 1.6vw, 1rem);
		bottom: clamp(0.55rem, 1.5vh, 0.9rem);
		z-index: 3;
		width: min(16.5rem, calc(100% - 1rem));
		pointer-events: auto;
	}

	.cycling-quote--desktop-chip:not(.cycling-quote--expanded) {
		width: auto;
	}

	.cycling-quote__footprint {
		position: absolute;
		right: 0;
		bottom: 0;
		z-index: -1;
		width: min(16.5rem, calc(100vw - 1rem));
		visibility: hidden;
		pointer-events: none;
	}

	.cycling-quote__desktop-open {
		position: relative;
		width: 100%;
	}

	.cycling-quote__close {
		position: absolute;
		top: 0;
		right: 0;
		z-index: 4;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 50%;
		cursor: pointer;
		color: var(--color-charcoal);
		background: transparent;
		opacity: 0.72;
	}

	.cycling-quote__close:hover,
	.cycling-quote__close:focus-visible {
		opacity: 1;
	}

	.cycling-quote__close:focus-visible {
		outline: 2px solid var(--color-oxblood, #6b1f2a);
		outline-offset: 2px;
	}

	/* Compact type + frame for desktop corner only (mobile uses the chip popover). */
	@media (min-width: 721px) {
		.cycling-quote--corner :global(.bubble) {
			--mark-size: 2.35rem;
			padding: 1.85rem 0.35rem 1.65rem 0.1rem;
		}

		/* Nudge the open mark slightly off the copy. */
		.cycling-quote--corner :global(.bubble__marks--open) {
			top: -0.15rem;
			left: -0.2rem;
		}

		.cycling-quote--corner :global(.bubble--underline .bubble__outline) {
			height: 2rem;
		}

		.cycling-quote--corner :global(.bubble__text) {
			font-size: 0.875rem;
			line-height: 1.32;
		}

		.cycling-quote--corner :global(.bubble__who) {
			margin-top: 0.45rem;
			font-size: 0.7rem;
			line-height: 1.25;
		}

		.cycling-quote--corner .cycling-quote__probe,
		.cycling-quote--corner .cycling-quote__footprint {
			width: 100%;
		}

		.cycling-quote--desktop-chip:not(.cycling-quote--expanded) .cycling-quote__footprint {
			width: min(16.5rem, calc(100vw - 1rem));
		}
	}

	/* Match FixedSource info chip: viewport-fixed, mirrored bottom corners. */
	.cycling-quote--mobile-chip {
		position: fixed;
		right: max(0.75rem, env(safe-area-inset-right, 0px));
		bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
		left: auto;
		width: auto;
		z-index: 46;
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

	.cycling-quote--expanded .cycling-quote__chip,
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
		border: 2px solid var(--color-charcoal);
		border-radius: 0.65rem;
		background: var(--color-cream);
		box-shadow: none;
	}

	/* Minimal pie — starts full gray at 12 o’clock, empties to transparent. */
	.cycling-quote__timer {
		position: absolute;
		top: 0.4rem;
		right: 0.4rem;
		z-index: 2;
		width: 0.7rem;
		height: 0.7rem;
		border-radius: 50%;
		pointer-events: none;
		background: conic-gradient(
			from 0deg,
			transparent calc(var(--timer, 0) * 100%),
			var(--color-control) 0
		);
	}

	.cycling-quote--desktop-chip .cycling-quote__timer {
		top: 0.35rem;
		right: 1.75rem;
	}

	/* Full-bleed above the chip row on mobile. */
	.cycling-quote--mobile-chip .cycling-quote__popover {
		position: fixed;
		left: max(0.75rem, env(safe-area-inset-left, 0px));
		right: max(0.75rem, env(safe-area-inset-right, 0px));
		bottom: calc(max(0.75rem, env(safe-area-inset-bottom, 0px)) + 2.65rem + 0.55rem);
		width: auto;
		max-width: none;
		padding: 0.85rem 1rem;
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

		.cycling-quote__timer {
			display: none;
		}
	}
</style>
