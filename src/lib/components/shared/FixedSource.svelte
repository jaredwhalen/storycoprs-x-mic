<script lang="ts">
	import { tick } from 'svelte';
	import { fade } from 'svelte/transition';
	import { Info } from '@lucide/svelte';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';
	import { MediaQuery } from 'svelte/reactivity';

	type Active = { text: string; light: boolean };

	const EMPTY: Active = { text: '', light: false };
	const FADE_MS = 220;
	const AUTO_CLOSE_MS = 4500;
	const PANEL_ID = 'fixed-source-panel';

	const reducedMotion = new MediaQuery('(prefers-reduced-motion: reduce)');
	const isMobile = new MediaQuery('(max-width: 720px)');

	let expanded = $state(false);
	let rootEl: HTMLDivElement | undefined = $state();
	let idleTimer: ReturnType<typeof setTimeout> | undefined;

	function activeSource(vh: number): Active {
		if (typeof document === 'undefined' || vh <= 0) return EMPTY;

		const stages = document.querySelectorAll<HTMLElement>('.shell[data-source]');
		let best: HTMLElement | null = null;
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
		const text = best.dataset.source?.trim() ?? '';
		if (!text) return EMPTY;
		return { text, light: best.dataset.sourceTone === 'light' };
	}

	const active = $derived.by(() => {
		void scrollY.current;
		const vh = innerHeight.current ?? 0;
		return activeSource(vh);
	});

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

	$effect(() => {
		if (!expanded || !isMobile.current) {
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
		const mobileCollapsed = isMobile.current && !expanded;
		if (!text || mobileCollapsed) {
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
		showMobileChip && 'fixed-source--mobile',
		showMobileChip && expanded && 'fixed-source--expanded',
		!isMobile.current && shellHeight != null && 'fixed-source--sized'
	]}
	style:height={!isMobile.current && shellHeight != null ? `${shellHeight}px` : undefined}
	style:--fade-ms="{FADE_MS}ms"
	aria-live="polite"
>
	{#if showMobileChip}
		<button
			type="button"
			class="fixed-source__chip"
			aria-expanded={expanded}
			aria-controls={PANEL_ID}
			aria-label={expanded ? 'Hide source' : 'Source'}
			onclick={togglePanel}
			onpointerdown={(e) => e.stopPropagation()}
		>
			<Info size={18} strokeWidth={2.25} aria-hidden="true" />
		</button>

		{#if expanded}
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
		{/if}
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
		left: clamp(0.85rem, 2.2vw, 1.5rem);
		bottom: clamp(0.75rem, 2vh, 1.25rem);
		z-index: 45;
		max-width: min(28rem, calc(100% - 2.5rem));
		min-height: 1.5em;
		margin: 0;
		pointer-events: none;
	}

	.fixed-source--mobile {
		left: max(0.75rem, env(safe-area-inset-left, 0px));
		bottom: max(0.75rem, env(safe-area-inset-bottom, 0px));
		max-width: none;
		min-height: 0;
		pointer-events: auto;
	}

	.fixed-source--expanded {
		z-index: 55;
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

	.source--light.fixed-source--mobile .fixed-source__chip {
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
		max-width: min(18rem, calc(100vw - 1.5rem - env(safe-area-inset-left, 0px) - env(safe-area-inset-right, 0px)));
		padding: 0.65rem 0.85rem;
		border-radius: 0.65rem;
		font-style: italic;
		background: var(--color-cream);
		color: var(--color-ink-muted);
		box-shadow: 0 0.35rem 1.5rem rgba(22, 20, 18, 0.16);
	}

	.source--light.fixed-source--mobile .fixed-source__panel {
		background: var(--color-charcoal);
		color: rgba(245, 240, 232, 0.88);
		box-shadow: 0 0.35rem 1.5rem rgba(0, 0, 0, 0.32);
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