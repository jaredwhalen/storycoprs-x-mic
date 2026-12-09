<script lang="ts">
	import { tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { ChevronDown, Info } from '@lucide/svelte';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';
	import { MediaQuery } from 'svelte/reactivity';
	import { mostVisibleStage, overlapsMainContent } from '#lib/cornerOverlap.ts';

	type Active = { text: string; light: boolean; stageId: string };

	const EMPTY: Active = { text: '', light: false, stageId: '' };
	const FADE_MS = 220;
	const AUTO_CLOSE_MS = 4500;
	const PANEL_ID = 'fixed-source-panel';

	/** Desktop overlap → chip on experiment setup (slide 8). */
	const OVERLAP_STAGE_IDS = new Set(['experiment-setup']);
	/** Long survey footnotes (slides 9–11) always use the collapsed chip on desktop. */
	const ALWAYS_CHIP_STAGE_IDS = new Set(['positive-difference']);

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const isMobile = new MediaQuery('(max-width: 720px)');

	let expanded = $state(false);
	let overlaps = $state(false);
	let rootEl: HTMLDivElement | undefined = $state();
	let footprintEl: HTMLDivElement | undefined = $state();
	let idleTimer: ReturnType<typeof setTimeout> | undefined;

	function activeSource(vh: number): Active {
		if (typeof document === 'undefined' || vh <= 0) return EMPTY;

		/* All stages — including slides with no credit — so empty sources clear the chip. */
		const stages = document.querySelectorAll<HTMLElement>('.stage');
		/*
		 * Prefer the deepest stage whose top has crossed a mid-viewport focus
		 * line. Area-based “most visible” keeps a tall pinned slide’s credit
		 * stuck while the next flow section (e.g. Audrey) is already readable.
		 */
		const focusY = vh * 0.72;
		let best: HTMLElement | null = null;

		for (const el of stages) {
			const pin = el.querySelector('.stage__pin') ?? el;
			const r = pin.getBoundingClientRect();
			if (r.top <= focusY && r.bottom > vh * 0.12) {
				best = el;
			}
		}

		if (!best) {
			let bestVisible = 0;
			for (const el of stages) {
				const pin = el.querySelector('.stage__pin') ?? el;
				const r = pin.getBoundingClientRect();
				const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
				if (visible > bestVisible) {
					bestVisible = visible;
					best = el;
				}
			}
			if (!best || bestVisible < vh * 0.12) return EMPTY;
		}

		const text = best.dataset.source?.trim() ?? '';
		if (!text) return EMPTY;
		return {
			text,
			light: best.dataset.sourceTone === 'light',
			stageId: best.id ?? ''
		};
	}

	const active = $derived.by(() => {
		void scrollY.current;
		const vh = innerHeight.current ?? 0;
		return activeSource(vh);
	});

	const forceDesktopChip = $derived(ALWAYS_CHIP_STAGE_IDS.has(active.stageId));
	const desktopChip = $derived(
		!isMobile.current &&
			Boolean(active.text) &&
			(forceDesktopChip || overlaps)
	);
	const useChip = $derived(Boolean(isMobile.current && active.text) || desktopChip);
	const showMobileChip = $derived(Boolean(isMobile.current && active.text));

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
		if (!active.text) {
			expanded = false;
		}
	});

	/** Start collapsed on stage / beat credit changes (esp. long 9–11 footnotes). */
	$effect(() => {
		void active.stageId;
		void active.text;
		expanded = false;
	});

	/** Desktop: collapse to icon when footnote would cover experiment-setup content. */
	$effect(() => {
		if (isMobile.current || !active.text || forceDesktopChip) {
			overlaps = false;
			return;
		}

		void scrollY.current;
		void innerHeight.current;
		const vh = innerHeight.current ?? 0;
		const host = mostVisibleStage(vh);
		const hostId = host?.id ?? '';

		if (!OVERLAP_STAGE_IDS.has(hostId)) {
			overlaps = false;
			return;
		}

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

	let stackEl: HTMLDivElement | undefined = $state();
	let shellHeight: number | null = $state(null);

	function measureTallest(): number {
		if (!stackEl) return 0;
		let max = 0;
		for (const node of stackEl.querySelectorAll('.fixed-source__text')) {
			max = Math.max(max, (node as HTMLElement).offsetHeight);
		}
		return max;
	}

	/** Hold shell height at the taller of outgoing/incoming copy, then ease to the survivor. */
	$effect(() => {
		const text = active.text;
		const chipCollapsed = useChip && !expanded;
		if (!text || chipCollapsed) {
			shellHeight = null;
			return;
		}

		let cancelled = false;
		const reduce = reducedMotion.current;

		void tick().then(async () => {
			if (cancelled) return;
			const tall = measureTallest();
			if (tall > 0) shellHeight = tall;
			if (reduce) return;

			await new Promise<void>((resolve) => {
				window.setTimeout(resolve, FADE_MS);
			});
			if (cancelled) return;
			const next = measureTallest();
			if (next > 0) shellHeight = next;
		});

		return () => {
			cancelled = true;
		};
	});
</script>

<div
	bind:this={rootEl}
	class={[
		'fixed-source',
		'source',
		active.light && 'source--light',
		!active.text && 'fixed-source--empty',
		useChip && 'fixed-source--chip',
		showMobileChip && 'fixed-source--mobile',
		desktopChip && 'fixed-source--desktop-chip',
		useChip && expanded && 'fixed-source--expanded',
		!useChip && shellHeight != null && 'fixed-source--sized',
		desktopChip && expanded && shellHeight != null && 'fixed-source--sized'
	]}
	style:height={(!useChip || (desktopChip && expanded)) && shellHeight != null
		? `${shellHeight}px`
		: undefined}
	style:--fade-ms="{FADE_MS}ms"
	aria-live="polite"
>
	{#if active.text && !isMobile.current}
		<div class="fixed-source__footprint" bind:this={footprintEl} aria-hidden="true">
			{active.text}
		</div>
	{/if}

	{#if useChip && !expanded}
		<button
			type="button"
			class="fixed-source__chip"
			aria-expanded="false"
			aria-controls={PANEL_ID}
			aria-label="Source"
			onclick={togglePanel}
			onpointerdown={(e) => e.stopPropagation()}
		>
			<Info size={18} strokeWidth={2.25} aria-hidden="true" />
		</button>
	{:else if showMobileChip && expanded}
		<button
			type="button"
			class="fixed-source__chip"
			aria-expanded="true"
			aria-controls={PANEL_ID}
			aria-label="Hide source"
			onclick={togglePanel}
			onpointerdown={(e) => e.stopPropagation()}
		>
			<Info size={18} strokeWidth={2.25} aria-hidden="true" />
		</button>

		<div
			id={PANEL_ID}
			class="fixed-source__panel source__panel"
			role="region"
			aria-label="Source"
			onpointerdown={() => bumpIdleTimer()}
			transition:fade={{ duration: reducedMotion.current ? 0 : 180 }}
		>
			<div class="fixed-source__stack" bind:this={stackEl}>
				{#key active.text}
					<span class="fixed-source__text">{active.text}</span>
				{/key}
			</div>
		</div>
	{:else if desktopChip && expanded}
		<div
			id={PANEL_ID}
			class="fixed-source__desktop-open"
			role="region"
			aria-label="Source"
		>
			<button
				type="button"
				class="fixed-source__close"
				aria-label="Hide source"
				onclick={closePanel}
			>
				<ChevronDown size={18} strokeWidth={2.25} aria-hidden="true" />
			</button>
			<div class="fixed-source__stack" bind:this={stackEl}>
				{#key active.text}
					<span
						class="fixed-source__text"
						in:fade={{ duration: reducedMotion.current ? 0 : FADE_MS }}
						out:fade={{ duration: reducedMotion.current ? 0 : FADE_MS }}
					>
						{active.text}
					</span>
				{/key}
			</div>
		</div>
	{:else if active.text}
		<div class="fixed-source__stack" bind:this={stackEl}>
			{#key active.text}
				<span
					class="fixed-source__text"
					in:fade={{ duration: reducedMotion.current ? 0 : FADE_MS }}
					out:fade={{ duration: reducedMotion.current ? 0 : FADE_MS }}
				>
					{active.text}
				</span>
			{/key}
		</div>
	{/if}
</div>

<style>
	.fixed-source {
		position: fixed;
		left: clamp(0.6rem, 1.6vw, 1rem);
		bottom: clamp(0.55rem, 1.5vh, 0.9rem);
		z-index: 45;
		max-width: min(24rem, calc(100% - 1.5rem));
		min-height: 1.5em;
		margin: 0;
		pointer-events: none;
		font-size: 0.6875rem;
		line-height: 1.3;
	}

	.fixed-source--chip {
		min-height: 0;
		max-width: none;
		pointer-events: auto;
	}

	.fixed-source--desktop-chip:not(.fixed-source--expanded) {
		max-width: none;
	}

	.fixed-source--desktop-chip.fixed-source--expanded {
		max-width: min(24rem, calc(100% - 1.5rem));
	}

	.fixed-source--mobile {
		left: max(0.75rem, env(safe-area-inset-left, 0px));
		bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
	}

	.fixed-source--expanded {
		z-index: 55;
	}

	.fixed-source__footprint {
		position: absolute;
		left: 0;
		bottom: 0;
		z-index: -1;
		width: max-content;
		max-width: min(24rem, calc(100vw - 1.5rem));
		visibility: hidden;
		pointer-events: none;
	}

	.fixed-source__desktop-open {
		display: flex;
		align-items: flex-start;
		gap: 0.25rem;
		pointer-events: auto;
	}

	.fixed-source__close {
		flex: none;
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
		color: inherit;
		background: transparent;
		opacity: 0.72;
	}

	.fixed-source__close:hover,
	.fixed-source__close:focus-visible {
		opacity: 1;
	}

	.fixed-source__close:focus-visible {
		outline: 2px solid var(--color-oxblood, #6b1f2a);
		outline-offset: 2px;
	}

	.fixed-source__chip {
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
			box-shadow 180ms ease,
			background 180ms ease;
	}

	.source--light.fixed-source--chip .fixed-source__chip {
		color: var(--color-cream);
		background: var(--color-charcoal);
		box-shadow: 0 0.25rem 1.25rem rgba(0, 0, 0, 0.35);
	}

	.fixed-source__chip:focus-visible {
		outline: 2px solid var(--color-oxblood, #6b1f2a);
		outline-offset: 2px;
	}

	.fixed-source--expanded .fixed-source__chip {
		transform: scale(0.96);
	}

	.fixed-source__panel {
		position: absolute;
		left: 0;
		bottom: calc(100% + 0.55rem);
		z-index: 1;
		width: max-content;
		max-width: min(
			18rem,
			calc(100vw - 1.5rem - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px))
		);
		padding: 0.65rem 0.85rem;
		border: 2px solid var(--color-charcoal);
		border-radius: 0.65rem;
		font-style: italic;
		background: var(--color-cream);
		color: var(--color-ink-muted);
		box-shadow: none;
	}

	/* Full-bleed above the chip row — matches the quote popup. */
	.fixed-source--mobile .fixed-source__panel {
		position: fixed;
		left: max(0.75rem, env(safe-area-inset-left, 0px));
		right: max(0.75rem, env(safe-area-inset-right, 0px));
		bottom: calc(max(0.75rem, env(safe-area-inset-bottom, 0px)) + 2.65rem + 0.55rem);
		width: auto;
		max-width: none;
		padding: 0.65rem 0.85rem;
	}

	.source--light.fixed-source--mobile .fixed-source__panel {
		border-color: var(--color-cream);
		background: var(--color-charcoal);
		color: rgba(245, 240, 232, 0.88);
		box-shadow: none;
	}

	.fixed-source--sized {
		overflow: hidden;
		transition: height var(--fade-ms, 220ms) ease;
	}

	.fixed-source--empty {
		visibility: hidden;
		pointer-events: none;
	}

	.fixed-source__stack {
		display: grid;
		width: 100%;
		min-width: 0;
	}

	/* Stack outgoing + incoming in one cell so height doesn’t double during the crossfade. */
	.fixed-source__text {
		grid-area: 1 / 1;
		width: 100%;
	}

	@media (prefers-reduced-motion: reduce) {
		.fixed-source--sized {
			transition: none;
		}

		.fixed-source__chip {
			transition: none;
		}
	}
</style>
