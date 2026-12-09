<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import {
		SURVEY_HEADER_BODY_AT,
		SURVEY_HEADER_BODY_SPAN,
		SURVEY_HEADER_SLUGS,
		surveyBridge
	} from '#lib/surveyBridge.svelte.ts';
	import { MediaQuery } from 'svelte/reactivity';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	let { title = 'Quantitative Survey' }: { title?: string } = $props();

	type Rect = { top: number; left: number; width: number; height: number };

	type Frame = {
		reduced: boolean;
		p: number;
		/** 1 = methods rest content fully visible; 0 = faded away. */
		restO: number;
		/** 1 = real methods title visible; 0 = clone / fixed has taken over. */
		sourceO: number;
		/** 1 = fixed sticky banner visible. */
		headerO: number;
		slide: number;
		/** Clone only while Y is pinned and X is still sliding right. */
		clone: (Rect & { slide: number }) | null;
	};

	const EMPTY: Frame = {
		reduced: false,
		p: 0,
		restO: 1,
		sourceO: 1,
		headerO: 0,
		slide: 0,
		clone: null
	};

	const isNarrow = new MediaQuery('(max-width: 720px)');

	function clamp(n: number, min = 0, max = 1) {
		return Math.min(max, Math.max(min, n));
	}

	function lerp(a: number, b: number, t: number) {
		return a + (b - a) * t;
	}

	function readRect(el: Element | null): Rect | null {
		if (!el) return null;
		const r = el.getBoundingClientRect();
		if (r.width < 1 || r.height < 1) return null;
		return { top: r.top, left: r.left, width: r.width, height: r.height };
	}

	function navHeightPx(): number {
		const probed = document.querySelector('header, .nav')?.getBoundingClientRect().height;
		if (probed && probed > 0) return probed;
		return 80;
	}

	/** Centered sticky banner under the nav. */
	function targetRect(vh: number, banner: HTMLElement | null): Rect {
		const nav = navHeightPx();
		const width = banner?.offsetWidth || 220;
		const height = banner?.offsetHeight || 44;
		return {
			top: nav + Math.min(28, vh * 0.035),
			left: (window.innerWidth - width) / 2,
			width,
			height
		};
	}

	function surveyBlockActive(vh: number): boolean {
		const first = document.getElementById(SURVEY_HEADER_SLUGS[0]);
		const last = document.getElementById(SURVEY_HEADER_SLUGS[SURVEY_HEADER_SLUGS.length - 1]);
		if (!first || !last) return false;
		const top = first.getBoundingClientRect().top;
		const bottom = last.getBoundingClientRect().bottom;
		return bottom > vh * 0.12 && top < vh * 0.92;
	}

	/**
	 * Mobile: no Methods morph — cards stay opaque and scroll off; sticky banner
	 * fades with ExperimentSetup body copy (same `--p` window), once methods clear.
	 */
	function narrowFrame(vh: number, stickyTop: number): Frame {
		const first = document.getElementById(SURVEY_HEADER_SLUGS[0]);
		const last = document.getElementById(SURVEY_HEADER_SLUGS[SURVEY_HEADER_SLUGS.length - 1]);
		if (!first || !last) {
			return { ...EMPTY };
		}

		const methods = document.getElementById('methods');
		const methodsBottom = methods?.getBoundingClientRect().bottom ?? 0;
		/* 0 while methods still intersect the banner band; 1 once fully clear. */
		const clearDist = Math.max(72, vh * 0.14);
		const cardsClear = clamp((stickyTop - methodsBottom) / clearDist);

		const setupP = Number.parseFloat(first.dataset.progress ?? '');
		const bodyIn = Number.isFinite(setupP)
			? clamp((setupP - SURVEY_HEADER_BODY_AT) / SURVEY_HEADER_BODY_SPAN)
			: 0;

		const bottom = last.getBoundingClientRect().bottom;
		const fadeOut = clamp((bottom - vh * 0.12) / Math.max(80, vh * 0.15));
		const headerO = Math.min(bodyIn, fadeOut, cardsClear);

		return {
			reduced: false,
			p: headerO > 0.5 ? 1 : 0,
			restO: 1,
			sourceO: 1,
			headerO,
			slide: 1,
			clone: null
		};
	}

	let measureEl: HTMLElement | undefined = $state();

	const bindMeasure: Attachment = (el) => {
		measureEl = el as HTMLElement;
		return () => {
			measureEl = undefined;
		};
	};

	const frame = $derived.by((): Frame => {
		const y = scrollY.current;
		const vh = innerHeight.current;
		const narrow = isNarrow.current;
		if (typeof document === 'undefined' || y == null || vh == null || vh <= 0) return EMPTY;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		const inBlock = surveyBlockActive(vh);
		const target = targetRect(vh, measureEl ?? null);
		const stickyTop = target.top;

		/* Stacked method cards must stay solid and scroll off — skip the drop bridge. */
		if (narrow) return narrowFrame(vh, stickyTop);

		const source = readRect(document.querySelector('[data-survey-source]'));

		if (reduced) {
			return {
				reduced: true,
				p: inBlock ? 1 : 0,
				restO: inBlock ? 0 : 1,
				sourceO: inBlock ? 0 : 1,
				headerO: inBlock ? 1 : 0,
				slide: 1,
				clone: null
			};
		}

		// Methods has scrolled away — keep the sticky banner through survey slides.
		if (!source) {
			return {
				reduced: false,
				p: inBlock ? 1 : 0,
				restO: 0,
				sourceO: 0,
				headerO: inBlock ? 1 : 0,
				slide: 1,
				clone: null
			};
		}

		/*
		 * Axis-separated handoff (no diagonal arc):
		 * 1. Header rides natural scroll (Y only). Rest fades as it approaches sticky Y.
		 * 2. When source.top hits sticky Y, lock Y.
		 * 3. Further scroll only drives X (and size) toward the centered banner.
		 */
		const distToPin = source.top - stickyTop;
		const fadeDistance = Math.max(160, vh * 0.42);
		const restO = clamp(distToPin / fadeDistance);

		const yPinned = source.top <= stickyTop;
		const overshoot = Math.max(0, stickyTop - source.top);
		const slideDistance = Math.max(120, vh * 0.18);
		const slide = yPinned ? clamp(overshoot / slideDistance) : 0;
		const sliding = yPinned && slide < 1;
		const landed = yPinned && slide >= 1;

		// Bridge progress for anything that keys off surveyBridge.p
		const p = yPinned ? 0.55 + slide * 0.45 : clamp(1 - distToPin / fadeDistance) * 0.55;

		let clone: Frame['clone'] = null;
		if (sliding) {
			clone = {
				top: stickyTop,
				left: lerp(source.left, target.left, slide),
				width: lerp(source.width, target.width, slide),
				height: lerp(source.height, target.height, slide),
				slide
			};
		}

		return {
			reduced: false,
			p,
			restO,
			sourceO: yPinned ? 0 : 1,
			headerO: landed && inBlock ? 1 : 0,
			slide,
			clone
		};
	});

	$effect(() => {
		const f = frame;
		surveyBridge.p = f.p;
		const root = document.documentElement;
		root.style.setProperty('--survey-bridge-p', String(f.p));
		root.style.setProperty('--survey-rest-o', String(f.restO));
		root.style.setProperty('--survey-source-o', String(f.sourceO));
		root.style.setProperty('--survey-header-o', String(f.headerO));

		return () => {
			surveyBridge.p = 0;
			for (const key of [
				'--survey-bridge-p',
				'--survey-rest-o',
				'--survey-source-o',
				'--survey-header-o'
			]) {
				root.style.removeProperty(key);
			}
		};
	});
</script>

<!-- Offscreen measure target so the X-slide lands on the real banner size. -->
<span class="survey-header survey-header--measure" {@attach bindMeasure} aria-hidden="true">{title}</span>

{#if frame.clone}
	<div class="survey-bridge" aria-hidden="true">
		<div
			class="survey-header survey-header--clone"
			style:top="{frame.clone.top}px"
			style:left="{frame.clone.left}px"
			style:width="{frame.clone.width}px"
			style:height="{frame.clone.height}px"
			style:--slide={frame.clone.slide}
		>
			{title}
		</div>
	</div>
{/if}

{#if frame.headerO > 0}
	<p class="survey-header survey-header--fixed" style:opacity={frame.headerO}>
		{title}
	</p>
{/if}

<style>
	.survey-header {
		margin: 0;
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		padding: 0.55rem 1.35rem;
		background: var(--color-charcoal);
		color: var(--color-cream);
		font-size: 1.0625rem;
		font-weight: var(--fw-bold);
		line-height: 1.2;
		letter-spacing: 0.01em;
		white-space: nowrap;
		border-radius: 0.2rem;
		text-align: center;
	}

	.survey-header--measure {
		position: fixed;
		top: 0;
		left: 0;
		visibility: hidden;
		pointer-events: none;
		z-index: -1;
	}

	.survey-bridge {
		position: fixed;
		inset: 0;
		z-index: 42;
		pointer-events: none;
	}

	.survey-header--clone {
		position: fixed;
		overflow: hidden;
		font-size: calc(1.125rem - 0.0625rem * var(--slide, 1));
	}

	.survey-header--fixed {
		position: fixed;
		top: calc(var(--nav-height, 4.5rem) + clamp(1rem, 3.5vh, 1.75rem));
		left: 50%;
		transform: translate3d(-50%, 0, 0);
		z-index: 42;
		pointer-events: none;
	}
</style>
