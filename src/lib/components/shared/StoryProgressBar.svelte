<script lang="ts">
	import {
		SURVEY_CHART_STAGE_ID,
		surveyChartBeatFill,
		surveyChartBeatStartProgress
	} from '#lib/surveyChartBeats.ts';
	import {
		activeLogicalSection,
		isSurveyChartStage,
		listStageElements,
		sectionWeightsForStage
	} from '#lib/storySections.ts';
	import { untrack } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	type Segment = {
		id: string;
		weight: number;
		parentId?: string;
		beatIndex?: number;
	};

	let { placement = 'footer' }: { placement?: 'header' | 'footer' } = $props();

	let segments = $state<Segment[]>([]);
	/** Displayed fills — ease toward targets so the enter-mode ~20% activate jump animates. */
	let displayFills = $state<Record<string, number>>({});
	/** Non-reactive jump animation bookkeeping (must survive effect re-runs on scroll). */
	let animatingJumpId: string | null = null;
	let jumpRaf = 0;

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');

	function clamp(n: number, min = 0, max = 1) {
		return Math.min(max, Math.max(min, n));
	}

	function titleFromId(id: string): string {
		return id
			.split('-')
			.filter(Boolean)
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
			.join(' ');
	}

	function stageToSegments(el: HTMLElement): Segment[] {
		const weights = sectionWeightsForStage(el);
		if (isSurveyChartStage(el.id)) {
			return weights.map((w, i) => ({
				...w,
				parentId: el.id,
				beatIndex: i
			}));
		}
		return weights;
	}

	function isSurveyBeatSegment(seg: Segment): boolean {
		return seg.parentId === SURVEY_CHART_STAGE_ID && seg.beatIndex !== undefined;
	}

	function usesFocusLineFill(stage: HTMLElement): boolean {
		return (
			stage.classList.contains('stage--immediate') ||
			stage.classList.contains('stage--narrow-unpin')
		);
	}

	function fillFromFocusLine(stage: HTMLElement, y: number, vh: number): number {
		const rect = stage.getBoundingClientRect();
		const docTop = rect.top + y;
		const h = Math.max(1, stage.offsetHeight);
		const focusDocY = y + vh * 0.72;
		return clamp((focusDocY - docTop) / h);
	}

	$effect(() => {
		void innerHeight.current;

		const measure = () => {
			segments = listStageElements().flatMap(stageToSegments);
		};

		measure();

		const ro =
			typeof ResizeObserver !== 'undefined'
				? new ResizeObserver(() => {
						measure();
					})
				: null;

		for (const el of listStageElements()) ro?.observe(el);

		return () => {
			ro?.disconnect();
		};
	});

	type SegmentView = Segment & { fill: number };

	function rawFillForSegment(seg: Segment, y: number, vh: number): number {
		const stageId = seg.parentId ?? seg.id;
		const stage = document.getElementById(stageId);
		if (!stage) return 0;

		if (isSurveyBeatSegment(seg) && seg.beatIndex !== undefined) {
			const p = parseFloat(stage.dataset.progress ?? '0');
			return clamp(surveyChartBeatFill(p, seg.beatIndex));
		}

		if (usesFocusLineFill(stage)) {
			return fillFromFocusLine(stage, y, vh);
		}

		const p = parseFloat(stage.dataset.progress ?? '');
		if (Number.isFinite(p)) return clamp(p);

		return fillFromFocusLine(stage, y, vh);
	}

	const targetViews = $derived.by((): SegmentView[] => {
		const y = scrollY.current ?? 0;
		const vh = innerHeight.current ?? 0;
		if (segments.length === 0 || vh <= 0) return [];

		const raw = segments.map((seg) => ({
			...seg,
			fill: rawFillForSegment(seg, y, vh)
		}));

		// Only one slice may be mid-progress: earlier = full, later = empty.
		const logical = activeLogicalSection(vh);
		let activeIdx = logical ? raw.findIndex((s) => s.id === logical.id) : -1;
		if (activeIdx < 0) {
			activeIdx = raw.findIndex((s) => s.fill > 0 && s.fill < 1);
		}
		if (activeIdx < 0) {
			const lastDone = [...raw].reverse().findIndex((s) => s.fill >= 1);
			activeIdx = lastDone < 0 ? 0 : raw.length - 1 - lastDone;
		}

		return raw.map((seg, i) => {
			if (i < activeIdx) return { ...seg, fill: 1 };
			if (i > activeIdx) return { ...seg, fill: 0 };
			return seg;
		});
	});

	const activeId = $derived(
		targetViews.find((s) => s.fill > 0 && s.fill < 1)?.id ??
			targetViews.filter((s) => s.fill >= 1).at(-1)?.id ??
			targetViews[0]?.id ??
			null
	);

	$effect(() => {
		const targets = targetViews;
		const active = activeId;
		const reduced = reducedMotion.current;

		if (targets.length === 0) {
			cancelAnimationFrame(jumpRaf);
			animatingJumpId = null;
			displayFills = {};
			return;
		}

		if (reduced) {
			cancelAnimationFrame(jumpRaf);
			animatingJumpId = null;
			displayFills = Object.fromEntries(targets.map((s) => [s.id, s.fill]));
			return;
		}

		// Already easing this slice — let rAF finish (don't cancel on scroll-driven re-runs).
		if (active && animatingJumpId === active) return;

		const prevMap = untrack(() => displayFills);
		const activeSeg = targets.find((s) => s.id === active);
		const prevActive = active ? prevMap[active] : undefined;
		const jumpTarget = activeSeg?.fill ?? 0;
		// Enter-mode head start when a slice activates (~0 → ~20%): ease instead of snap.
		const shouldAnimateJump =
			!!active &&
			activeSeg != null &&
			(prevActive == null || prevActive <= 0.001) &&
			jumpTarget > 0.04 &&
			jumpTarget < 0.95;

		if (!shouldAnimateJump) {
			cancelAnimationFrame(jumpRaf);
			animatingJumpId = null;
			displayFills = Object.fromEntries(targets.map((s) => [s.id, s.fill]));
			return;
		}

		cancelAnimationFrame(jumpRaf);
		animatingJumpId = active;
		const next: Record<string, number> = Object.fromEntries(
			targets.map((s) => [s.id, s.id === active ? 0 : s.fill])
		);
		displayFills = next;

		const ease = 0.22;
		let cur = { ...next };

		const tick = () => {
			const latest = untrack(() => targetViews);
			const stillActive = untrack(() => activeId);
			if (stillActive !== animatingJumpId) {
				animatingJumpId = null;
				displayFills = Object.fromEntries(latest.map((s) => [s.id, s.fill]));
				return;
			}
			let moving = false;
			const frame: Record<string, number> = {};
			for (const seg of latest) {
				const to = seg.fill;
				if (seg.id !== stillActive) {
					frame[seg.id] = to;
					continue;
				}
				const from = cur[seg.id] ?? 0;
				const delta = to - from;
				if (Math.abs(delta) < 0.002) {
					frame[seg.id] = to;
				} else {
					frame[seg.id] = from + delta * ease;
					moving = true;
				}
			}
			cur = frame;
			displayFills = frame;
			if (moving) {
				jumpRaf = requestAnimationFrame(tick);
			} else {
				animatingJumpId = null;
			}
		};

		jumpRaf = requestAnimationFrame(tick);
	});

	const segmentViews = $derived(
		targetViews.map((seg) => ({
			...seg,
			fill: displayFills[seg.id] ?? seg.fill
		}))
	);

	const ready = $derived(segments.length > 0);

	const onClose = $derived.by(() => {
		void scrollY.current;
		const vh = innerHeight.current ?? 0;
		if (vh <= 0) return false;
		return activeLogicalSection(vh)?.id === 'close';
	});

	function scrollToSurveyBeat(beatIndex: number) {
		const stage = document.getElementById(SURVEY_CHART_STAGE_ID);
		const vh = innerHeight.current;
		if (!stage || vh == null || vh <= 0) return;

		const reduced =
			typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
		const behavior = reduced ? 'instant' : 'smooth';

		const range = Math.max(1, stage.offsetHeight - vh);
		const total = range + vh;
		const rect = stage.getBoundingClientRect();
		const docTop = rect.top + (scrollY.current ?? 0);
		const targetP = surveyChartBeatStartProgress(beatIndex);
		const top = Math.max(0, targetP * total - vh + docTop);

		window.scrollTo({ top, behavior });
	}

	function scrollToSection(id: string) {
		const seg = segments.find((s) => s.id === id);
		if (seg && isSurveyBeatSegment(seg) && seg.beatIndex !== undefined) {
			scrollToSurveyBeat(seg.beatIndex);
			return;
		}

		const el = document.getElementById(id);
		if (!el) return;
		const reduced =
			typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
		el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' });
	}
</script>

<nav
	class={[
		'story-progress',
		`story-progress--${placement}`,
		ready && 'story-progress--ready',
		onClose && 'story-progress--on-close'
	]}
	aria-label="Story progress"
	aria-hidden={onClose ? 'true' : undefined}
>
	<div class="story-progress__bar">
		{#each segmentViews as seg (seg.id)}
			<button
				type="button"
				class="story-progress__segment"
				style:flex={`${seg.weight} 1 0`}
				aria-label={titleFromId(seg.id)}
				aria-current={activeId === seg.id ? 'true' : undefined}
				onclick={() => scrollToSection(seg.id)}
			>
				<span class="story-progress__track" aria-hidden="true">
					<span class="story-progress__fill" style:width="{seg.fill * 100}%"></span>
				</span>
			</button>
		{/each}
	</div>
</nav>

<style>
	.story-progress {
		width: 100%;
		z-index: 199;
		box-sizing: border-box;
		height: calc(var(--progress-height, 0.25rem) + 0.125rem);
		padding: 0 0 0.125rem;
		margin: 0;
		border: none;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.35s ease;
	}

	.story-progress--ready {
		opacity: 1;
	}

	.story-progress--ready.story-progress--on-close {
		opacity: 0;
		pointer-events: none;
	}

	.story-progress--on-close .story-progress__segment {
		pointer-events: none;
	}

	.story-progress--footer {
		/*
		 * Float slightly above the viewport bottom while scrolling (gap below),
		 * but keep the bar itself flush — when the region ends it meets <Footer />
		 * with no cream strip underneath.
		 */
		--story-progress-footer-h: var(--progress-height, 0.25rem);
		--story-progress-footer-gap: 0.125rem;
		position: sticky;
		top: calc(
			100dvh - var(--story-progress-footer-h) - var(--story-progress-footer-gap) -
				env(safe-area-inset-bottom, 0px)
		);
		bottom: auto;
		height: var(--story-progress-footer-h);
		padding: 0;
		margin: 0;
		background: var(--color-cream);
		box-shadow: 0 -1px 0 var(--color-line);
	}

	.story-progress--footer .story-progress__segment:focus-visible {
		outline: 2px solid var(--color-charcoal);
		outline-offset: 2px;
	}

	.story-progress--footer .story-progress__track {
		background: color-mix(in srgb, var(--color-charcoal) 22%, transparent);
	}

	.story-progress--footer .story-progress__fill {
		background: rgb(0 0 0 / 45%);
	}

	/* Pinned header chrome — switch placement="header" to restore */
	.story-progress--header {
		position: fixed;
		top: var(--nav-height);
		left: 0;
		right: 0;
		width: auto;
		background: var(--color-charcoal);
		box-shadow: 0 1px 0 rgba(245, 240, 232, 0.08);
	}

	.story-progress--header .story-progress__segment:focus-visible {
		outline: 2px solid var(--color-cream);
		outline-offset: 2px;
	}

	.story-progress--header .story-progress__track {
		background: color-mix(in srgb, var(--color-cream) 30%, transparent);
	}

	.story-progress--header .story-progress__fill {
		background: rgb(0 0 0 / 90%);
	}

	.story-progress__bar {
		display: flex;
		align-items: stretch;
		gap: 0.125rem;
		box-sizing: border-box;
		width: 100%;
		height: 100%;
		padding-inline: 0.125rem;
	}

	.story-progress__segment {
		position: relative;
		min-width: 0;
		height: 100%;
		padding: 0;
		margin: 0;
		border: none;
		background: transparent;
		cursor: pointer;
		pointer-events: auto;
	}

	.story-progress__track {
		display: block;
		overflow: hidden;
		width: 100%;
		height: 100%;
		border-radius: 999px;
	}

	.story-progress__fill {
		display: block;
		height: 100%;
		border-radius: 999px;
	}

	@media (prefers-reduced-motion: reduce) {
		.story-progress {
			transition: none;
		}

		.story-progress--ready.story-progress--on-close {
			visibility: hidden;
		}
	}
</style>