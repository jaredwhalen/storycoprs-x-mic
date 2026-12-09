<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import type { Quote } from '#lib/content/types.ts';
	import type { QuoteFrameId } from '#lib/quoteFrames.ts';
	import QuoteBubble from './QuoteBubble.svelte';

	let {
		quotes = [],
		interleave = false,
		/** Optional per-quote frame ids (falls back to the shared shape cycle). */
		frames,
		/**
		 * `false`: static.
		 * `progress`: fade/slide with ancestor stage `--p`.
		 * `view`: fly/fade from the sides, scrubbed to each quote’s viewport progress.
		 */
		scrub = false as false | 'progress' | 'view',
		/** `--p` where the first quote begins revealing (`progress` only). */
		scrubFrom = 0.22,
		/** `--p` step between successive quotes (`progress` only). */
		scrubStep = 0.1,
		/** Length of each quote’s reveal window (`progress` only). */
		scrubSpan = 0.14
	}: {
		quotes?: Quote[];
		/** Alternate left/right quotes for a zigzag instead of keeping copy order. */
		interleave?: boolean;
		frames?: QuoteFrameId[];
		scrub?: false | 'progress' | 'view';
		scrubFrom?: number;
		scrubStep?: number;
		scrubSpan?: number;
	} = $props();

	const ordered = $derived.by(() => {
		if (!interleave) return quotes;
		const left = quotes.filter((q) => q.side !== 'right');
		const right = quotes.filter((q) => q.side === 'right');
		const out: Quote[] = [];
		for (let i = 0; i < Math.max(left.length, right.length); i += 1) {
			if (left[i]) out.push(left[i]);
			if (right[i]) out.push(right[i]);
		}
		return out;
	});

	/** Per-node viewport progress 0→1 (scrubbed to scroll, not one-shot). */
	const bindViewProgress: Attachment<HTMLElement> = (node) => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			node.style.setProperty('--q-in', '1');
			return;
		}

		let raf = 0;
		const measure = () => {
			raf = 0;
			const vh = window.innerHeight || 1;
			const rect = node.getBoundingClientRect();
			// Enter from the lower third; finish as the quote reaches mid-viewport.
			const start = vh * 0.95;
			const end = vh * 0.4;
			const t = (start - rect.top) / Math.max(1, start - end);
			node.style.setProperty('--q-in', String(Math.min(1, Math.max(0, t))));
		};

		const schedule = () => {
			if (raf) return;
			raf = requestAnimationFrame(measure);
		};

		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			if (raf) cancelAnimationFrame(raf);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	};
</script>

{#if ordered.length > 0}
	<ul class={['quotes', scrub && 'quotes--scrub', scrub === 'view' && 'quotes--view']}>
		{#each ordered as quote, i (quote.id ?? i)}
			{@const side = quote.side === 'right' ? 'right' : quote.side === 'center' ? 'center' : 'left'}
			<li
				class={[
					'quotes__item',
					`quotes__item--${side}`,
					scrub === 'progress' && 'quotes__item--progress',
					scrub === 'view' && 'quotes__item--view'
				]}
				style:--q-from={scrub === 'progress' ? scrubFrom + i * scrubStep : undefined}
				style:--q-span={scrub === 'progress' ? scrubSpan : undefined}
				{@attach scrub === 'view' ? bindViewProgress : undefined}
			>
				<QuoteBubble {quote} shape={i} frame={frames?.[i]} />
			</li>
		{/each}
	</ul>
{/if}

<style>
	.quotes {
		display: flex;
		flex-direction: column;
		gap: var(--space-6);
		width: 100%;
	}

	.quotes--scrub {
		gap: var(--space-7);
	}

	.quotes__item {
		width: min(100%, 36rem);
	}

	.quotes__item--left {
		margin-right: auto;
	}

	.quotes__item--right {
		margin-left: auto;
	}

	.quotes__item--center {
		margin-inline: auto;
		width: min(100%, 46rem);
	}

	/* Stagger the right column down a bit like the Figma zigzag (skip when it leads). */
	.quotes--scrub .quotes__item--right:not(:first-child) {
		margin-top: var(--space-8);
	}

	.quotes__item--progress {
		--q-in: clamp(0, (var(--p) - var(--q-from)) / var(--q-span), 1);
		opacity: var(--q-in);
		transform: translate3d(0, calc((1 - var(--q-in)) * 2rem), 0);
		will-change: opacity, transform;
	}

	.quotes__item--view {
		opacity: var(--q-in, 0);
		will-change: opacity, transform;
	}

	.quotes__item--view.quotes__item--left {
		transform: translate3d(calc((1 - var(--q-in, 0)) * -3.5rem), 0, 0);
	}

	.quotes__item--view.quotes__item--right {
		transform: translate3d(calc((1 - var(--q-in, 0)) * 3.5rem), 0, 0);
	}

	.quotes__item--view.quotes__item--center {
		transform: translate3d(0, calc((1 - var(--q-in, 0)) * 2rem), 0);
	}

	@media (max-width: 720px) {
		.quotes,
		.quotes--scrub {
			gap: var(--space-4);
		}

		.quotes__item {
			width: 100%;
		}

		.quotes--scrub .quotes__item--right {
			margin-top: 0;
		}

		.quotes__item--view.quotes__item--left {
			transform: translate3d(calc((1 - var(--q-in, 0)) * -1.75rem), 0, 0);
		}

		.quotes__item--view.quotes__item--right {
			transform: translate3d(calc((1 - var(--q-in, 0)) * 1.75rem), 0, 0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.quotes__item--progress,
		.quotes__item--view {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
