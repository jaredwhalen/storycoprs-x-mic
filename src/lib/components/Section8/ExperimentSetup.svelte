<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import type { MarkSpec } from '#lib/content/rich.ts';
	import {
		SURVEY_HEADER_BODY_AT,
		SURVEY_HEADER_BODY_SPAN
	} from '#lib/surveyBridge.svelte.ts';
	import { MediaQuery } from 'svelte/reactivity';
	import ExperimentCards from './ExperimentCards.svelte';

	const isNarrow = new MediaQuery('(max-width: 720px)');

	let {
		section,
		height,
		divider
	}: SlideProps & {
		surveyTitle?: string;
	} = $props();

	const BODY_MARKS: MarkSpec[] = [
		{ phrase: 'one of three StoryCorps stories', tone: 'bold' },
		{ phrase: 'control video.', tone: 'bold' }
	];

	const REVEAL_AT = SURVEY_HEADER_BODY_AT;
	const REVEAL_SPAN = SURVEY_HEADER_BODY_SPAN;
	const revealBodyAt = REVEAL_AT;
	const revealCardsAt = REVEAL_AT + 0.06;
	const revealCardStep = 0.04;

	const BOTTOM_PAD_PX = 16;
	const MIN_FRAME_H_PX = 72;

	/**
	 * Narrow pin: shrink frame max-width so header + copy + 2×2 cards fit in the
	 * sticky viewport with a little bottom padding.
	 */
	const bindViewportFit: Attachment<HTMLElement> = (node) => {
		const narrowMq = window.matchMedia('(max-width: 720px)');
		let raf = 0;

		const navPx = () => {
			const probed = document.querySelector('header.nav, .nav')?.getBoundingClientRect().height;
			if (probed && probed > 0) return probed;
			const raw = getComputedStyle(document.documentElement).getPropertyValue('--nav-height');
			const rem = Number.parseFloat(raw);
			return Number.isFinite(rem) ? rem * 16 : 68;
		};

		const fit = () => {
			raf = 0;
			if (!narrowMq.matches) {
				node.style.removeProperty('--experiment-frame-max');
				node.style.removeProperty('--experiment-frame-h');
				return;
			}

			const inner = node.closest('.shell__inner');
			let shellPadY = 0;
			if (inner) {
				const is = getComputedStyle(inner);
				shellPadY =
					(Number.parseFloat(is.paddingTop) || 0) + (Number.parseFloat(is.paddingBottom) || 0);
			}

			/* Content box under the nav, inside shell padding, with bottom air. */
			const avail = window.innerHeight - navPx() - BOTTOM_PAD_PX - shellPadY;
			const header = node.querySelector('.experiment__header-slot');
			const body = node.querySelector('.experiment__body');
			const cards = node.querySelector('.cards');
			const label = node.querySelector('.card__label');

			const gap = Number.parseFloat(getComputedStyle(node).gap) || 0;
			const padTop = Number.parseFloat(getComputedStyle(node).paddingTop) || 0;
			const pieces = [header, body, cards].filter(Boolean).length;
			const stackGaps = Math.max(0, pieces - 1) * gap;

			const headerH = header?.getBoundingClientRect().height ?? 0;
			const bodyH = body?.getBoundingClientRect().height ?? 0;
			const labelH = label?.getBoundingClientRect().height ?? 18;
			const card = node.querySelector('.card');
			const cardGap = card ? Number.parseFloat(getComputedStyle(card).gap) || 8 : 8;
			const gridGap = cards ? Number.parseFloat(getComputedStyle(cards).gap) || 16 : 16;
			const rows = 2;

			/* Keep width near the column; only the organic height is squeezed. */
			const gridW = cards?.clientWidth || node.clientWidth;
			const frameW = Math.min(Math.max(MIN_FRAME_H_PX, (gridW - gridGap) / 2), 14.5 * 16);

			const chrome = padTop + headerH + bodyH + stackGaps + rows * (labelH + cardGap) + gridGap;
			let frameH = Math.max(MIN_FRAME_H_PX, (avail - chrome) / rows);

			node.style.setProperty('--experiment-frame-max', `${Math.floor(frameW)}px`);
			node.style.setProperty('--experiment-frame-h', `${Math.floor(frameH)}px`);

			/* Second pass — squish height further if the block still spills. */
			requestAnimationFrame(() => {
				const top = node.getBoundingClientRect().top;
				const bottomLimit = window.innerHeight - BOTTOM_PAD_PX;
				const usedBottom = node.getBoundingClientRect().bottom;
				if (usedBottom <= bottomLimit || top < 0) return;
				const allowed = bottomLimit - top;
				const used = node.getBoundingClientRect().height;
				if (used <= allowed || used < 1) return;
				frameH = Math.max(MIN_FRAME_H_PX, frameH * (allowed / used));
				node.style.setProperty('--experiment-frame-h', `${Math.floor(frameH)}px`);
			});
		};

		const schedule = () => {
			if (raf) return;
			raf = requestAnimationFrame(fit);
		};

		schedule();
		window.addEventListener('resize', schedule);
		narrowMq.addEventListener('change', schedule);
		const ro = new ResizeObserver(schedule);
		ro.observe(node);
		return () => {
			if (raf) cancelAnimationFrame(raf);
			window.removeEventListener('resize', schedule);
			narrowMq.removeEventListener('change', schedule);
			ro.disconnect();
		};
	};
</script>

<SectionShell
	slug={section.slug}
	{height}
	{divider}
	width="wide"
	source={section.source}
	animatePanel={false}
	progressMode="enter"
	narrowMode="pin"
	panelAlign={isNarrow.current ? 'start' : 'center'}
>
	<div
		class="experiment"
		style:--reveal-span={REVEAL_SPAN}
		style:--reveal-body-at={revealBodyAt}
		style:--reveal-cards-at={revealCardsAt}
		style:--reveal-card-step={revealCardStep}
		{@attach bindViewportFit}
	>
		<!-- Space for the fixed Quantitative Survey header that drops in from Methods. -->
		<div class="experiment__header-slot" aria-hidden="true"></div>

		{#if section.body}
			<p class="experiment__body lead">
				<RichText text={section.body} marks={BODY_MARKS} />
			</p>
		{/if}

		<ExperimentCards cards={section.cards} stagger />
	</div>
</SectionShell>

<style>
	.experiment {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-6);
		width: 100%;
		--in-body: clamp(0, (var(--p) - var(--reveal-body-at)) / var(--reveal-span), 1);
	}

	.experiment__header-slot {
		height: 2.85rem;
		width: 100%;
		flex-shrink: 0;
	}

	.experiment__body {
		margin: 0;
		width: min(100%, var(--column));
		text-align: left;
		text-wrap: pretty;
		opacity: var(--in-body);
		transform: translate3d(0, calc((1 - var(--in-body)) * 1.25rem), 0);
		will-change: opacity, transform;
	}

	@media (max-width: 720px) {
		.experiment {
			gap: var(--space-4);
			/* Top packing under nav; bottom air comes from the fit budget. */
			padding-top: 0.35rem;
		}

		.experiment__body {
			font-size: clamp(0.95rem, 0.88rem + 0.35vw, 1.125rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.experiment__body {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
