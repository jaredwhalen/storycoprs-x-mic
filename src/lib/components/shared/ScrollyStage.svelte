<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { ClassValue } from 'svelte/elements';
	import { MediaQuery } from 'svelte/reactivity';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	/** Resolve layout height strings like `180svh` / `200vh` / `1200px` to px. */
	function heightToPx(value: string, vh: number): number {
		const raw = value.trim();
		const svh = raw.match(/^([\d.]+)svh$/i);
		if (svh) return (Number(svh[1]) / 100) * vh;
		const dvh = raw.match(/^([\d.]+)dvh$/i);
		if (dvh) return (Number(dvh[1]) / 100) * vh;
		const hvh = raw.match(/^([\d.]+)vh$/i);
		if (hvh) return (Number(hvh[1]) / 100) * vh;
		const px = raw.match(/^([\d.]+)px$/i);
		if (px) return Number(px[1]);
		return vh * 1.5;
	}

	let {
		height = '150svh',
		id,
		class: className,
		reveal = 'scroll',
		/**
		 * `pin`: `--p` is 0 when the slide sticks, 1 at end of track (default).
		 * `enter`: `--p` starts as the slide enters the viewport, so reveals
		 * happen while scrolling into the section — not after an empty pin.
		 */
		progressMode = 'pin',
		/**
		 * On max-width 720px: `unpin` drops sticky scroll (default);
		 * `pin` keeps sticky stages (e.g. survey chart).
		 */
		narrowMode = 'unpin',
		/** When false, the panel stays fully visible; children scrub with `--p` themselves. */
		animatePanel = true,
		/**
		 * Vertical align inside the sticky pin. Use `start` when content can grow
		 * (e.g. expandable cards) so flex re-centering doesn’t jump the layout.
		 */
		panelAlign = 'center',
		/** Shown by the fixed source credit; empty omits the data attribute. */
		source = '',
		/** `light` on dark panels so the fixed credit can invert. */
		sourceTone = 'dark',
		backdrop,
		children
	}: {
		/**
		 * `scroll`: `--p` tracks scroll through the stage.
		 * `immediate`: `--p` is pinned to 1 so content is visible on load.
		 */
		reveal?: 'scroll' | 'immediate';
		progressMode?: 'pin' | 'enter';
		narrowMode?: 'unpin' | 'pin';
		/**
		 * Scroll track length. Must be taller than the viewport so the page can
		 * scroll while the pin stays fixed and `--p` (0→1) drives the reveal.
		 */
		height?: string;
		id?: string;
		class?: ClassValue;
		animatePanel?: boolean;
		panelAlign?: 'center' | 'start';
		source?: string;
		sourceTone?: 'dark' | 'light';
		/** Non-scrolling layer behind the content (video, decor). */
		backdrop?: Snippet;
		children: Snippet;
	} = $props();

	let stageEl: HTMLElement | undefined = $state();
	let panelEl: HTMLElement | undefined = $state();
	/** Natural panel content height (px). */
	let contentH = $state(0);

	const isNarrow = new MediaQuery('(max-width: 720px)');
	const narrowUnpin = $derived(isNarrow.current && narrowMode === 'unpin' && reveal !== 'immediate');
	const narrowPin = $derived(isNarrow.current && narrowMode === 'pin' && reveal !== 'immediate');

	/**
	 * Desktop sticky slides whose content taller than one viewport: grow the
	 * scroll track and unclip the pin so readers can scroll through before the
	 * next bridge / stage handoff.
	 */
	const tall = $derived.by(() => {
		if (reveal === 'immediate' || narrowUnpin || narrowPin) return false;
		const vh = innerHeight.current ?? 0;
		if (vh <= 0 || contentH <= 0) return false;
		return contentH > vh + 12;
	});

	const resolvedHeight = $derived.by(() => {
		const vh = innerHeight.current ?? 0;
		if (!tall || vh <= 0) return height;

		const layoutPx = heightToPx(height, vh);
		// Keep the configured scrub tail after the content has been scrolled through.
		const scrubTail = Math.max(layoutPx - vh, vh * 0.75);
		const needed = contentH + scrubTail;
		return `${Math.ceil(Math.max(layoutPx, needed))}px`;
	});

	const bindStage: Attachment = (el) => {
		stageEl = el as HTMLElement;
		return () => {
			stageEl = undefined;
		};
	};

	$effect(() => {
		const panel = panelEl;
		if (!panel || reveal === 'immediate' || narrowUnpin) {
			contentH = 0;
			return;
		}

		const measure = () => {
			contentH = Math.ceil(panel.scrollHeight);
		};

		measure();
		const ro =
			typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => measure()) : null;
		ro?.observe(panel);

		return () => {
			ro?.disconnect();
		};
	});

	const progress = $derived.by(() => {
		if (reveal === 'immediate' || narrowUnpin) return 1;

		// Subscribe to window scroll/size so progress updates on scroll.
		const y = scrollY.current;
		const vh = innerHeight.current;
		const el = stageEl;
		if (el == null || y == null || vh == null || vh <= 0) return 0;

		const reduced =
			typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
		const rect = el.getBoundingClientRect();
		const range = Math.max(1, el.offsetHeight - vh);

		if (reduced) {
			return rect.bottom > 0 && rect.top < vh ? 1 : 0;
		}

		if (progressMode === 'enter') {
			// 0 when stage top meets viewport bottom; 1 after full sticky travel.
			// When the slide first pins, p ≈ vh / (range + vh) (~0.5 for 200svh).
			const traveled = vh - rect.top;
			const total = range + vh;
			return Math.min(1, Math.max(0, traveled / total));
		}

		// pin: 0 at sticky start, 1 at end of track
		return Math.min(1, Math.max(0, -rect.top / range));
	});
</script>

<section
	{id}
	class={[
		'stage',
		reveal === 'immediate' && 'stage--immediate',
		narrowUnpin && 'stage--narrow-unpin',
		narrowPin && 'stage--narrow-pin',
		tall && 'stage--tall',
		!animatePanel && reveal === 'scroll' && 'stage--panel-static',
		(panelAlign === 'start' || tall) && 'stage--align-start',
		className
	]}
	style:--stage-h={resolvedHeight}
	style:--p={progress}
	data-progress={progress.toFixed(3)}
	data-source={source || undefined}
	data-source-tone={source ? sourceTone : undefined}
	{@attach bindStage}
>
	<div class="stage__pin">
		{#if backdrop}
			<div class="stage__backdrop" aria-hidden="true">
				{@render backdrop()}
			</div>
		{/if}
		<div class="stage__panel" bind:this={panelEl}>
			{@render children()}
		</div>
	</div>
</section>

<style>
	.stage {
		position: relative;
		/* Invisible foreground track — scrolling here advances --p while the pin stays put. */
		height: var(--stage-h, 150svh);
	}

	.stage__pin {
		position: sticky;
		top: 0;
		height: 100svh;
		overflow: hidden;
		/* Critical: do not trap wheel/touch; document scroll owns the track. */
		pointer-events: none;
	}

	.stage__backdrop {
		position: absolute;
		inset: 0;
		overflow: hidden;
	}

	.stage__panel {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		justify-content: safe center;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		padding-top: var(--nav-height);
		/* Re-enable hits for CTAs / cards / typology. */
		pointer-events: auto;
		/* Reveal while scrolling the invisible track (p 0.05 → 0.28). */
		--reveal: clamp(0, (var(--p) - 0.05) / 0.23, 1);
		opacity: var(--reveal);
		transform: translate3d(0, calc((1 - var(--reveal)) * 1.75rem), 0);
		will-change: opacity, transform;
	}

	/*
	 * Content taller than one viewport: unclip the pin and size the track to the
	 * content + scrub tail so readers can scroll through before the next handoff.
	 */
	.stage--tall .stage__pin {
		height: auto;
		min-height: 100svh;
		overflow: visible;
	}

	.stage--tall .stage__panel {
		height: auto;
		min-height: 100svh;
	}

	.stage--tall .stage__backdrop {
		/* Follow the tall pin instead of a 100svh clip. */
		inset: 0;
		height: 100%;
		overflow: visible;
	}

	/*
	 * Immediate stages: 100dvh is a floor, not a ceiling. Tall copy can grow.
	 * Hero sits under the nav-slot, so it must subtract --nav-height or the
	 * bottom (scroll cue) falls below the fold.
	 */
	.stage--immediate {
		height: auto;
		min-height: 100vh;
		min-height: 100dvh;
	}

	.stage--immediate .stage__pin {
		position: relative;
		height: auto;
		min-height: 100vh;
		min-height: 100dvh;
		overflow: visible;
	}

	.stage--immediate .stage__panel {
		height: auto;
		min-height: 100vh;
		min-height: 100dvh;
		opacity: 1;
		transform: none;
		will-change: auto;
	}

	.stage--immediate.hero,
	.stage--immediate.hero .stage__pin,
	.stage--immediate.hero .stage__panel {
		min-height: calc(100vh - var(--nav-height));
		min-height: calc(100dvh - var(--nav-height));
	}

	/* Progress-driven slides: keep the panel solid; children scrub with --p. */
	.stage--panel-static .stage__panel {
		opacity: 1;
		transform: none;
		will-change: auto;
	}

	.stage--align-start .stage__panel {
		justify-content: flex-start;
	}

	/*
	 * Narrow unpin (default ≤720px): content-sized, no sticky track —
	 * avoids empty 180svh scroll while keeping reveals fully landed (--p = 1).
	 */
	.stage--narrow-unpin {
		height: auto;
		min-height: 0;
	}

	.stage--narrow-unpin .stage__pin {
		position: relative;
		height: auto;
		overflow: visible;
	}

	.stage--narrow-unpin .stage__panel {
		height: auto;
		/* Document-flow sections sit under a fixed nav; full --nav-height here
		 * leaves a huge empty band after SquiggleDividers. Keep a light top pad. */
		padding-top: var(--space-4);
		opacity: 1;
		transform: none;
		will-change: auto;
	}

	/*
	 * Narrow pin (opt-in ≤720px): keep scroll track; sticky pin fills the
	 * viewport and scrolls internally when content is taller than the screen.
	 */
	.stage--narrow-pin {
		height: var(--stage-h);
	}

	.stage--narrow-pin .stage__pin {
		height: 100dvh;
		max-height: 100dvh;
		min-height: 100dvh;
		overflow-x: clip;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
	}

	.stage--narrow-pin .stage__panel {
		height: auto;
		min-height: 100%;
	}

	@media (prefers-reduced-motion: reduce) {
		.stage__panel {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
