<script lang="ts">
	import { browser } from '$app/environment';
	import { page } from '$app/state';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';
	import { activeStageByFocusLine } from '#lib/cornerOverlap.ts';

	const enabled = $derived(browser && page.url.searchParams.has('debug'));

	type Info = { id: string; progress: string | null; index: number; total: number };

	const info = $derived.by((): Info | null => {
		if (!enabled) return null;
		void scrollY.current;
		const vh = innerHeight.current ?? 0;
		const el = activeStageByFocusLine(vh);
		if (!el) return null;
		const stages = [...document.querySelectorAll<HTMLElement>('.stage')];
		return {
			id: el.id || '(no id)',
			progress: el.dataset.progress ?? null,
			index: stages.indexOf(el) + 1,
			total: stages.length
		};
	});
</script>

{#if enabled}
	<div class="section-debug" aria-hidden="true">
		<span class="section-debug__label">debug</span>
		{#if info}
			<span class="section-debug__row">
				<span class="section-debug__key">id</span>
				{info.id}
			</span>
			<span class="section-debug__row">
				<span class="section-debug__key">stage</span>
				{info.index}/{info.total}
			</span>
			{#if info.progress != null}
				<span class="section-debug__row">
					<span class="section-debug__key">progress</span>
					{info.progress}
				</span>
			{/if}
		{:else}
			<span class="section-debug__row">no active stage</span>
		{/if}
	</div>
{/if}

<style>
	.section-debug {
		position: fixed;
		left: 0.5rem;
		top: 4.5rem;
		z-index: 190;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		max-width: min(18rem, calc(100vw - 1rem));
		padding: 0.4rem 0.55rem;
		border-radius: 0.3rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.6875rem;
		line-height: 1.35;
		color: var(--color-cream, #f5f0e8);
		background: color-mix(in srgb, var(--color-charcoal, #303e48) 88%, transparent);
		pointer-events: none;
	}

	.section-debug__label {
		text-transform: uppercase;
		letter-spacing: 0.08em;
		opacity: 0.6;
	}

	.section-debug__row {
		overflow-wrap: anywhere;
	}

	.section-debug__key {
		display: inline-block;
		min-width: 4.5em;
		opacity: 0.6;
	}
</style>
