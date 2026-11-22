<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	let {
		id,
		slug,
		height = '180vh',
		stickyTop = 'var(--nav-height)',
		progress = $bindable(0),
		active = $bindable(false),
		background,
		children,
		class: className = ''
	}: {
		id?: number | string;
		slug?: string;
		/** Total scroll length for the stage (CSS length). */
		height?: string;
		stickyTop?: string;
		progress?: number;
		active?: boolean;
		background?: Snippet;
		children?: Snippet<[number]>;
		class?: string;
	} = $props();

	const anchor = $derived(slug ? `section-${slug}` : id != null ? `section-${id}` : undefined);

	function clamp01(n: number): number {
		return Math.min(1, Math.max(0, n));
	}

	const trackScroll: Attachment<HTMLElement> = (element) => {
		const update = () => {
			const rect = element.getBoundingClientRect();
			const viewH = window.innerHeight || 1;
			const travel = Math.max(1, rect.height - viewH);
			progress = clamp01(-rect.top / travel);
			active = rect.top < viewH * 0.65 && rect.bottom > viewH * 0.25;
		};

		update();
		window.addEventListener('scroll', update, { passive: true });
		window.addEventListener('resize', update);

		return () => {
			window.removeEventListener('scroll', update);
			window.removeEventListener('resize', update);
		};
	};
</script>

<section
	{@attach trackScroll}
	class={['stage', className]}
	id={anchor}
	data-section-id={id}
	data-active={active}
	style:--stage-height={height}
	style:--sticky-top={stickyTop}
	style:--stage-progress={String(progress)}
>
	<div class="stage__sticky">
		{#if background}
			<div class="stage__bg">
				{@render background()}
			</div>
		{/if}
		<div class="stage__fg">
			{#if children}
				{@render children(progress)}
			{/if}
		</div>
	</div>
</section>

<style>
	.stage {
		position: relative;
		height: var(--stage-height, 180vh);
		isolation: isolate;
	}

	.stage__sticky {
		position: sticky;
		top: var(--sticky-top, var(--nav-height));
		height: calc(100vh - var(--sticky-top, var(--nav-height)));
		overflow: hidden;
		display: grid;
	}

	.stage__bg,
	.stage__fg {
		grid-area: 1 / 1;
		min-height: 0;
	}

	.stage__bg {
		position: relative;
		z-index: 0;
	}

	.stage__fg {
		position: relative;
		z-index: 1;
		display: grid;
		align-content: center;
		padding: clamp(1.25rem, 4vw, 3rem) var(--section-pad-x);
		pointer-events: none;
	}

	.stage__fg :global(a),
	.stage__fg :global(button),
	.stage__fg :global(input),
	.stage__fg :global([role='button']),
	.stage__fg :global(.panel),
	.stage__fg :global(.chart),
	.stage__fg :global(.quotes),
	.stage__fg :global(.stats-pair) {
		pointer-events: auto;
	}

	@media (max-width: 720px) {
		.stage {
			height: auto;
			min-height: var(--stage-height, 140vh);
		}

		.stage__sticky {
			position: relative;
			top: 0;
			height: auto;
			min-height: calc(100svh - var(--nav-height));
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.stage {
			height: auto;
			min-height: 0;
		}

		.stage__sticky {
			position: relative;
			top: 0;
			height: auto;
			min-height: calc(100svh - var(--nav-height));
		}
	}
</style>
