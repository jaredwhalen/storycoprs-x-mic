<script lang="ts">
	import type { Quote } from '#lib/content/types.ts';
	import { splitAttribution } from '#lib/content/rich.ts';
	import { tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { ChevronRight, Quote as QuoteIcon, X } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';
	import { overlapsMainContent } from '#lib/cornerOverlap.ts';
	import { quoteFrameSpec } from '#lib/quoteFrames.ts';
	import { typologyAccent, typologyFromSegment } from '#lib/typology.ts';
	import QuoteBubble from './QuoteBubble.svelte';

	const underlineOutline = quoteFrameSpec('underlined').outline;
	/**
	 * Effective dash length for the progress draw (true `getTotalLength()` ≈ 509;
	 * 320 lines the visible end — including the curl — up with the quote swap).
	 */
	const PROGRESS_PATH_LENGTH = 320;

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
		interval = 5500,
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

	const FLY_MS = 380;
	/** Short travel so the swap reads as a soft fade-slide, not a clipped wipe. */
	const FLY_OFFSET = '0.55rem';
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
	let contentX = $state('0');
	let quoteSnap = $state(false);
	let shellHeight: number | null = $state(null);
	let shellEl: HTMLDivElement | undefined = $state();
	let probeEl: HTMLDivElement | undefined = $state();
	/** 0→1 progress through the current autoplay interval (underline draw). */
	let timerProgress = $state(0);

	const safeIndex = $derived(quotes.length === 0 ? 0 : displayIndex % quotes.length);
	const displayQuote = $derived(quotes[safeIndex] ?? quotes[0]);
	const nextQuote = $derived(
		quotes.length < 2 ? undefined : quotes[(safeIndex + 1) % quotes.length]
	);
	/** Same ink as the quote marks / darker SVG stroke. */
	const quoteAccent = $derived.by(() => {
		if (color) return color;
		const segment = splitAttribution(displayQuote?.attribution).segment;
		const typology = typologyFromSegment(segment);
		return typology ? typologyAccent(typology) : 'var(--color-charcoal)';
	});
	const animate = $derived(!reducedMotion.current);
	const chipCollapsed = $derived(useChip && !expanded);
	const autoplayPaused = $derived(paused || chipCollapsed || (mobileCorner && !stageActive));
	const showTimer = $derived(quotes.length >= 2 && !chipCollapsed);
	/** Count + next chevron — always on for multi-quote (not hover-gated). */
	const showNextControl = $derived(showTimer);
	const quotePositionLabel = $derived(`${safeIndex + 1}/${quotes.length}`);

	function pauseFromControls(next: boolean) {
		if (!pauseOnHover || chipCollapsed) return;
		paused = next;
	}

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
		timerProgress = 0;

		if (!animate) {
			displayIndex = nextIndex;
			contentOpacity = 1;
			contentX = '0';
			shellHeight = null;
			return;
		}

		transitioning = true;

		const fromHeight = shellEl?.offsetHeight ?? 0;
		const toHeight = probeEl?.offsetHeight ?? fromHeight;

		// Fade current text out briefly, then swap immediately (no long hold on a finished draw).
		contentOpacity = 0;
		contentX = FLY_OFFSET;
		await sleep(Math.min(160, FLY_MS));

		quoteSnap = true;
		contentX = `calc(-1 * ${FLY_OFFSET})`;
		shellHeight = fromHeight;
		displayIndex = nextIndex;
		await tick();

		void shellEl?.offsetHeight;
		shellHeight = toHeight;
		quoteSnap = false;
		await tick();

		contentOpacity = 1;
		contentX = '0';

		await sleep(Math.max(FLY_MS, HEIGHT_MS));
		shellHeight = null;
		transitioning = false;
	}

	function onNextQuoteClick(event: MouseEvent) {
		event.stopPropagation();
		void advance();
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
			/* Draw finished — advance on this frame; progress resets inside advance(). */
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

{#snippet chrome()}
	{#if showNextControl}
		<button
			type="button"
			class="cycling-quote__next-row"
			aria-label="Next quote ({quotePositionLabel})"
			onclick={onNextQuoteClick}
			onmouseenter={() => pauseFromControls(true)}
			onmouseleave={() => pauseFromControls(false)}
			onfocusin={() => pauseFromControls(true)}
			onfocusout={() => pauseFromControls(false)}
		>
			<span class="cycling-quote__next-count" aria-hidden="true">{quotePositionLabel}</span>
			<ChevronRight size={16} strokeWidth={2.25} aria-hidden="true" />
		</button>
	{/if}
{/snippet}

{#snippet quoteShell()}
	<div
		bind:this={shellEl}
		class={[
			'cycling-quote__shell',
			animate && 'cycling-quote__shell--animate',
			quoteSnap && 'cycling-quote__shell--snap'
		]}
		style:height={shellHeight == null ? 'auto' : `${shellHeight}px`}
		style:--quote-opacity={contentOpacity}
		style:--quote-x={contentX}
		style:--fly-ms="{FLY_MS}ms"
		style:--height-ms="{HEIGHT_MS}ms"
	>
		{@render chrome()}
		<div
			class="cycling-quote__fill"
			style:--timer={timerProgress}
			style:--accent={quoteAccent}
			style:--progress-len={PROGRESS_PATH_LENGTH}
		>
			<QuoteBubble quote={displayQuote} {color} frame="underlined" />
			{#if showTimer}
				<svg
					class="cycling-quote__progress"
					viewBox={underlineOutline.viewBox}
					preserveAspectRatio="none"
					aria-hidden="true"
				>
					<path d={underlineOutline.d} />
				</svg>
			{/if}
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
				<X size={18} strokeWidth={2.25} aria-hidden="true" />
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
					<X size={16} strokeWidth={2.25} aria-hidden="true" />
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
		top: 0.3rem;
		right: 0.25rem;
		z-index: 4;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1rem;
		height: 1rem;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		font: inherit;
		font-size: 0.6875rem;
		font-weight: var(--fw-regular);
		letter-spacing: 0.04em;
		line-height: 1;
		cursor: pointer;
		pointer-events: auto;
		color: color-mix(in srgb, var(--color-charcoal) 62%, transparent);
		background: transparent;
		box-shadow: none;
		transition:
			color 140ms ease,
			font-weight 140ms ease;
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

		.cycling-quote--corner .cycling-quote__progress {
			height: 2rem;
		}

		.cycling-quote--corner :global(.bubble__text) {
			font-size: 1rem;
			line-height: 1.35;
		}

		.cycling-quote--corner :global(.bubble__who) {
			margin-top: 0.45rem;
			font-size: 0.78rem;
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

	.cycling-quote__next-row {
		position: absolute;
		top: 0.35rem;
		right: 0.4rem;
		z-index: 2;
		display: inline-flex;
		align-items: center;
		gap: 0.2rem;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		font: inherit;
		cursor: pointer;
		pointer-events: auto;
		color: color-mix(in srgb, var(--color-charcoal) 62%, transparent);
		background: transparent;
		box-shadow: none;
		transition: color 140ms ease;
	}

	.cycling-quote--desktop-chip .cycling-quote__next-row {
		top: 0.3rem;
		right: 1.75rem;
	}

	.cycling-quote__next-row:hover,
	.cycling-quote__next-row:focus-visible {
		color: var(--color-charcoal);
	}

	.cycling-quote__next-count {
		font-size: 0.6875rem;
		font-weight: var(--fw-regular);
		letter-spacing: 0.04em;
		line-height: 1;
		font-variant-numeric: tabular-nums;
		transition: font-weight 140ms ease;
	}

	.cycling-quote__next-row:hover .cycling-quote__next-count,
	.cycling-quote__next-row:focus-visible .cycling-quote__next-count {
		font-weight: var(--fw-bold);
	}

	.cycling-quote__next-row :global(svg) {
		display: block;
		flex-shrink: 0;
		width: 1rem;
		height: 1rem;
		stroke-width: 2.25;
		transition: stroke-width 140ms ease;
	}

	.cycling-quote__next-row:hover :global(svg),
	.cycling-quote__next-row:focus-visible :global(svg) {
		stroke-width: 2.75;
	}

	.cycling-quote__next-row:focus-visible {
		outline: 2px solid var(--color-oxblood, #6b1f2a);
		outline-offset: 2px;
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
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		width: 100%;
	}

	/* Height morph on the shell only; bubble stays natural height (flex-end anchor). */
	.cycling-quote__shell--animate {
		transition: height var(--height-ms) ease;
	}

	.cycling-quote__fill {
		position: relative;
		width: 100%;
		flex: 0 0 auto;
	}

	.cycling-quote__progress {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 1;
		height: 2.75rem;
		pointer-events: none;
		overflow: visible;
	}

	.cycling-quote__progress path {
		fill: none;
		stroke: var(--accent);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: var(--progress-len);
		stroke-dashoffset: calc(var(--progress-len) * (1 - var(--timer, 0)));
	}

	/* Soft fade-slide — short travel; marks + underline never flash. */
	.cycling-quote__shell--animate :global(.bubble__text),
	.cycling-quote__shell--animate :global(.bubble__who) {
		opacity: var(--quote-opacity, 1);
		transform: translate3d(var(--quote-x, 0), 0, 0);
		transition:
			opacity var(--fly-ms) cubic-bezier(0.22, 0.8, 0.3, 1),
			transform var(--fly-ms) cubic-bezier(0.22, 0.8, 0.3, 1);
	}

	.cycling-quote__shell--snap :global(.bubble__text),
	.cycling-quote__shell--snap :global(.bubble__who) {
		transition: none;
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

		.cycling-quote__progress {
			display: none;
		}
	}
</style>
