<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { ClassValue } from 'svelte/elements';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	let {
		height = '150svh',
		id,
		class: className,
		backdrop,
		children
	}: {
		/**
		 * Scroll track length. Must be taller than the viewport so the page can
		 * scroll while the pin stays fixed and `--p` (0→1) drives the reveal.
		 */
		height?: string;
		id?: string;
		class?: ClassValue;
		/** Non-scrolling layer behind the content (video, decor). */
		backdrop?: Snippet;
		children: Snippet;
	} = $props();

	let stageEl: HTMLElement | undefined = $state();

	const bindStage: Attachment = (el) => {
		stageEl = el as HTMLElement;
		return () => {
			stageEl = undefined;
		};
	};

	const progress = $derived.by(() => {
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

		return Math.min(1, Math.max(0, -rect.top / range));
	});
</script>

<section
	{id}
	class={['stage', className]}
	style:--stage-h={height}
	style:--p={progress}
	data-progress={progress.toFixed(3)}
	{@attach bindStage}
>
	<div class="stage__pin">
		{#if backdrop}
			<div class="stage__backdrop" aria-hidden="true">
				{@render backdrop()}
			</div>
		{/if}
		<div class="stage__panel">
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

	@media (prefers-reduced-motion: reduce) {
		.stage__panel {
			opacity: 1;
			transform: none;
			will-change: auto;
		}
	}
</style>
