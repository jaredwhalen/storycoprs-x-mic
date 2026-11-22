<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	let {
		id,
		slug,
		height = '150vh',
		stickyTop = 'var(--nav-height)',
		/** media = full-bleed sticky moment; flow = continuous cream narrative beat */
		mode = 'flow',
		progress = $bindable(0),
		active = $bindable(false),
		background,
		children,
		class: className = ''
	}: {
		id?: number | string;
		slug?: string;
		height?: string;
		stickyTop?: string;
		mode?: 'flow' | 'media';
		progress?: number;
		active?: boolean;
		background?: Snippet;
		children?: Snippet<[number]>;
		class?: string;
	} = $props();

	const anchor = $derived(slug ? `section-${slug}` : id != null ? `section-${id}` : undefined);

	/** Soft bell: fade in early, hold, fade out late — continuous narrative, not hard cuts. */
	const contentOpacity = $derived.by(() => {
		const p = progress;
		if (p < 0.12) return p / 0.12;
		if (p > 0.88) return (1 - p) / 0.12;
		return 1;
	});

	const contentShift = $derived.by(() => {
		const p = progress;
		if (p < 0.12) return (1 - p / 0.12) * 22;
		if (p > 0.88) return -((p - 0.88) / 0.12) * 18;
		return 0;
	});

	const bgOpacity = $derived.by(() => {
		if (mode !== 'media') return 1;
		const p = progress;
		if (p < 0.08) return 0.35 + (p / 0.08) * 0.65;
		if (p > 0.92) return 0.35 + ((1 - p) / 0.08) * 0.65;
		return 1;
	});

	function clamp01(n: number): number {
		return Math.min(1, Math.max(0, n));
	}

	const trackScroll: Attachment<HTMLElement> = (element) => {
		const update = () => {
			const rect = element.getBoundingClientRect();
			const viewH = window.innerHeight || 1;
			const travel = Math.max(1, rect.height - viewH);
			progress = clamp01(-rect.top / travel);
			active = rect.top < viewH * 0.7 && rect.bottom > viewH * 0.2;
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
	class={['stage', `stage--${mode}`, className]}
	id={anchor}
	data-section-id={id}
	data-active={active}
	style:--stage-height={height}
	style:--sticky-top={stickyTop}
	style:--stage-progress={String(progress)}
	style:--content-opacity={String(contentOpacity)}
	style:--content-shift="{contentShift}px"
	style:--bg-opacity={String(bgOpacity)}
>
	<div class="stage__sticky">
		{#if background}
			<div class="stage__bg" aria-hidden="true">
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
		height: var(--stage-height, 150vh);
		/* Allow soft bleed into neighbors — avoids hard slide seams */
		margin-block: -1px;
	}

	.stage--flow {
		background: transparent;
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
		opacity: var(--bg-opacity, 1);
		transition: opacity 80ms linear;
	}

	.stage__fg {
		position: relative;
		z-index: 1;
		display: grid;
		align-content: center;
		padding: clamp(1.75rem, 5vw, 3.75rem) var(--section-pad-x);
		pointer-events: none;
		opacity: var(--content-opacity, 1);
		transform: translate3d(0, var(--content-shift, 0px), 0);
		will-change: opacity, transform;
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
			min-height: var(--stage-height, 130vh);
		}

		.stage__sticky {
			position: relative;
			top: 0;
			height: auto;
			min-height: calc(100svh - var(--nav-height));
		}

		.stage__fg {
			opacity: 1;
			transform: none;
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

		.stage__fg,
		.stage__bg {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
