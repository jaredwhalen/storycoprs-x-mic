<script lang="ts">
	import PlaceholderMedia from '../PlaceholderMedia.svelte';
	import type { Snippet } from 'svelte';

	let {
		kind = 'bg',
		label = '[Placeholder: media]',
		tone = 'charcoal',
		overlay = 'dark',
		/** Soft cream ramps so media moments blend into adjacent chapters */
		blend = true,
		children
	}: {
		kind?: 'video' | 'bg' | 'image';
		label?: string;
		tone?: 'stone' | 'olive' | 'oxblood' | 'charcoal';
		overlay?: 'dark' | 'cream' | 'none';
		blend?: boolean;
		children?: Snippet;
	} = $props();
</script>

<div
	class={['bleed', { 'bleed--blend': blend }]}
	data-overlay={overlay}
	aria-hidden={children ? undefined : true}
>
	<div class="bleed__media">
		{#if kind === 'video'}
			<!-- Layout shell for silent looping hero video; real src arrives later -->
			<div class="bleed__video-shell" role="img" aria-label={label}>
				<PlaceholderMedia kind="video" {label} fill {tone} />
				<div class="bleed__video-hint" aria-hidden="true">
					<span>Full-bleed loop</span>
					<span>muted · silent · no controls</span>
				</div>
			</div>
		{:else}
			<PlaceholderMedia kind={kind === 'image' ? 'image' : 'bg'} {label} fill {tone} />
		{/if}
	</div>

	{#if overlay !== 'none'}
		<div class="bleed__overlay" aria-hidden="true"></div>
	{/if}

	{#if blend}
		<div class="bleed__edge bleed__edge--top" aria-hidden="true"></div>
		<div class="bleed__edge bleed__edge--bottom" aria-hidden="true"></div>
	{/if}

	{#if children}
		<div class="bleed__foreground">
			{@render children()}
		</div>
	{/if}
</div>

<style>
	.bleed {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: var(--color-charcoal);
	}

	.bleed__media {
		position: absolute;
		inset: 0;
	}

	.bleed__media :global(.placeholder) {
		height: 100%;
		aspect-ratio: auto;
		min-height: 100%;
		border: none;
		border-radius: 0;
		padding: 0;
	}

	.bleed__video-shell {
		position: relative;
		height: 100%;
		width: 100%;
	}

	.bleed__video-shell :global(.placeholder) {
		height: 100%;
	}

	.bleed__video-hint {
		position: absolute;
		inset: auto 0 12% 0;
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		color: rgba(255, 255, 255, 0.72);
		font-size: 0.78rem;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		pointer-events: none;
		z-index: 1;
	}

	.bleed__overlay {
		position: absolute;
		inset: 0;
		pointer-events: none;
		z-index: 1;
	}

	.bleed[data-overlay='dark'] .bleed__overlay {
		background: linear-gradient(
			180deg,
			rgba(48, 62, 72, 0.22) 0%,
			rgba(48, 62, 72, 0.48) 42%,
			rgba(48, 62, 72, 0.7) 100%
		);
	}

	.bleed[data-overlay='cream'] .bleed__overlay {
		background: linear-gradient(
			180deg,
			color-mix(in srgb, var(--color-cream) 35%, transparent),
			color-mix(in srgb, var(--color-cream) 78%, transparent)
		);
	}

	.bleed__edge {
		position: absolute;
		left: 0;
		right: 0;
		height: min(28vh, 12rem);
		pointer-events: none;
		z-index: 2;
	}

	.bleed__edge--top {
		top: 0;
		background: linear-gradient(180deg, var(--color-cream) 0%, transparent 100%);
	}

	.bleed__edge--bottom {
		bottom: 0;
		background: linear-gradient(0deg, var(--color-cream) 0%, transparent 100%);
	}

	.bleed__foreground {
		position: relative;
		z-index: 3;
		height: 100%;
		display: grid;
		align-content: center;
		padding: clamp(1.5rem, 4vw, 3rem) var(--section-pad-x);
	}
</style>
