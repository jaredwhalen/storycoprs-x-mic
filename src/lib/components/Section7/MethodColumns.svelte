<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import RichText from '#lib/components/shared/RichText.svelte';
	import type { Column } from '#lib/content/types.ts';

	let {
		columns = [],
		/** Stagger each card’s fade using ancestor `--p` + `--reveal-cards-at`. */
		stagger = false
	}: {
		columns?: Column[];
		stagger?: boolean;
	} = $props();

	/** Header colors follow Figma order: charcoal, oxblood, olive, uncertain blue. */
	const HEADERS = [
		'var(--color-charcoal)',
		'var(--color-oxblood)',
		'var(--color-olive)',
		'var(--type-uncertain)'
	];

	/**
	 * Mobile stages unpin (`--p` = 1), so scrub each card to its own viewport
	 * progress for a light fade / rise on scroll-in.
	 */
	const bindViewIn: Attachment<HTMLElement> = (node) => {
		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			node.style.setProperty('--card-in', '1');
			return;
		}

		let raf = 0;
		const measure = () => {
			raf = 0;
			const vh = window.innerHeight || 1;
			const rect = node.getBoundingClientRect();
			const start = vh * 0.94;
			const end = vh * 0.58;
			const t = (start - rect.top) / Math.max(1, start - end);
			node.style.setProperty('--card-in', String(Math.min(1, Math.max(0, t))));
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

<ul class={['methods', stagger && 'methods--stagger']}>
	{#each columns as column, i (column.id ?? i)}
		<li
			class={['method', column.id === 'method-survey' && 'method--survey']}
			style:--header={HEADERS[i % HEADERS.length]}
			style:--card-i={i}
			{@attach stagger ? bindViewIn : undefined}
		>
			<h3
				class={['method__title', column.id === 'method-survey' && 'method__title--survey-source']}
				data-survey-source={column.id === 'method-survey' ? '' : undefined}
			>
				{column.title}
			</h3>
			<p class="method__body"><RichText text={column.body} /></p>
		</li>
	{/each}
</ul>

<style>
	.methods {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--space-4);
		width: 100%;
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.method {
		display: flex;
		flex-direction: column;
		overflow: hidden;
		border-radius: var(--radius-card);
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		/* Non-survey cards fade out with the Methods handoff. */
		opacity: var(--survey-rest-o, 1);
	}

	.method--survey {
		/* Keep the survey card shell present so the title can hand off; body fades. */
		opacity: 1;
		background: color-mix(in srgb, var(--color-white) calc(var(--survey-rest-o, 1) * 100%), transparent);
		box-shadow: none;
	}

	.methods--stagger .method {
		--card-from: calc(var(--reveal-cards-at) + var(--card-i) * var(--reveal-card-step));
		--reveal-o: clamp(0, (var(--p) - var(--card-from)) / var(--reveal-span), 1);
		opacity: calc(var(--reveal-o) * var(--survey-rest-o, 1));
		transform: translate3d(0, calc((1 - var(--reveal-o)) * 1.35rem), 0);
		will-change: opacity, transform;
	}

	.methods--stagger .method--survey {
		opacity: var(--reveal-o);
	}

	.method__title {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 3.25rem;
		margin: 0;
		padding: var(--space-2) var(--space-3);
		background: var(--header);
		color: var(--color-white);
		font-size: 1.0625rem;
		font-weight: var(--fw-bold);
		line-height: 1.2;
		text-align: center;
	}

	/* Hidden once the sliding clone takes over. */
	.method__title--survey-source {
		opacity: var(--survey-source-o, 1);
	}

	.method__body {
		margin: 0;
		padding: var(--space-3);
		font-size: 0.875rem;
		font-weight: var(--fw-regular);
		line-height: 1.45;
		color: var(--color-charcoal);
		text-align: left;
		text-wrap: pretty;
		opacity: var(--survey-rest-o, 1);
	}

	@media (max-width: 1100px) {
		.methods {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 720px) {
		/* Stage is unpinned on narrow — drive reveal from --card-in instead of --p. */
		.methods--stagger .method {
			opacity: var(--card-in, 0);
			transform: translate3d(0, calc((1 - var(--card-in, 0)) * 1.1rem), 0);
		}

		.methods--stagger .method--survey {
			opacity: var(--card-in, 0);
		}
	}

	@media (max-width: 600px) {
		.methods {
			grid-template-columns: minmax(0, 1fr);
		}

		.method__title {
			min-height: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.methods--stagger .method {
			opacity: var(--survey-rest-o, 1);
			transform: none;
			will-change: auto;
		}

		.methods--stagger .method--survey {
			opacity: 1;
		}
	}
</style>
