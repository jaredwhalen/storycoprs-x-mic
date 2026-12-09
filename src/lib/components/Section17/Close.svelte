<script lang="ts">
	import RichText from '#lib/components/shared/RichText.svelte';
	import SectionShell from '#lib/components/shared/SectionShell.svelte';
	import type { SlideProps } from '#lib/components/shared/slide.ts';
	import { assetUrl } from '#lib/paths.ts';
	import type { Attachment } from 'svelte/attachments';

	let { section, height }: SlideProps = $props();

	/** Timed enter: draw stroke, then fill + content together. */
	const DRAW_DUR = 1.15;
	const FILL_DUR = 0.55;
	const FILL_DELAY = DRAW_DUR;
	const PANEL_FADE_DUR = 0.45;

	const FRAME_PATH =
		'M869.96 79.2613C877.026 239.851 862.894 408.088 869.96 568.678C869.96 618.384 853.472 645.149 822.851 645.149C589.659 652.796 365.89 633.678 149.187 645.149C102.077 648.973 78.5227 671.914 64.3899 641.325C52.6126 614.56 80.8782 583.972 95.011 614.56C106.788 641.325 54.968 656.62 21.9915 637.502C0.79227 622.208 3.14774 583.972 3.14774 530.442C-1.56319 377.499 10.2142 224.557 3.14776 79.2612C0.792296 25.7313 21.9915 2.7899 59.679 2.7899C283.448 10.437 507.218 -4.85721 730.987 6.61349C785.163 10.4371 818.14 -1.03363 841.694 2.78993C860.538 6.6135 869.96 29.5549 869.96 79.2613Z';

	let length = $state(0);
	let reduced = $state(false);
	/** Section in view — drives fade + whether enter should run. */
	let active = $state(false);
	/** True while enter keyframes should run (cleared after leave fade so replay works). */
	let playing = $state(false);

	const measure: Attachment<SVGPathElement> = (path) => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		length = Math.ceil(path.getTotalLength());
	};

	const observeClose: Attachment<HTMLDivElement> = (root) => {
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let fadeTimer: ReturnType<typeof setTimeout> | undefined;

		const setActive = (next: boolean) => {
			if (next === active) return;
			active = next;
			if (fadeTimer) {
				clearTimeout(fadeTimer);
				fadeTimer = undefined;
			}
			if (next) {
				// Restart enter sequence (drop then re-add playing on next frame).
				playing = false;
				requestAnimationFrame(() => {
					if (active) playing = true;
				});
			} else {
				// Keep completed visuals while the panel fades out, then reset.
				fadeTimer = setTimeout(() => {
					if (!active) playing = false;
					fadeTimer = undefined;
				}, PANEL_FADE_DUR * 1000 + 40);
			}
		};

		if (typeof IntersectionObserver === 'undefined') {
			setActive(true);
			return;
		}

		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
						setActive(true);
					} else if (!entry.isIntersecting || entry.intersectionRatio < 0.14) {
						setActive(false);
					}
				}
			},
			{ threshold: [0, 0.14, 0.28, 0.5, 0.75], rootMargin: '0px 0px -6% 0px' }
		);

		io.observe(root);

		return () => {
			io.disconnect();
			if (fadeTimer) clearTimeout(fadeTimer);
		};
	};
</script>

<span id="download-report"></span>
<SectionShell
	slug={section.slug}
	{height}
	tone="transparent"
	animatePanel={false}
	reveal="immediate"
>
	{#snippet decor()}
		<img
			class="close-bg"
			src={assetUrl('/media/section-17/hands-bg.jpg')}
			alt=""
			decoding="async"
		/>
		<div class="close-bg-vignette" aria-hidden="true"></div>
	{/snippet}

	<div class="close" {@attach observeClose}>
		<div
			class={['close__panel', active && 'is-in']}
			style:--draw-dur="{DRAW_DUR}s"
			style:--fill-dur="{FILL_DUR}s"
			style:--fill-delay="{FILL_DELAY}s"
			style:--panel-fade="{PANEL_FADE_DUR}s"
		>
			<svg
				class="close__frame"
				viewBox="0 0 874 659"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
				aria-hidden="true"
				preserveAspectRatio="none"
			>
				<path
					{@attach measure}
					class={[
						'close__frame-path',
						length > 0 && 'is-ready',
						length > 0 && playing && !reduced && 'is-playing',
						reduced && active && 'is-static'
					]}
					d={FRAME_PATH}
					stroke-width="4"
					stroke-linecap="round"
					stroke-linejoin="round"
					style:--len={length}
				/>
			</svg>

			<div class={['close__content', playing && !reduced && 'is-revealing', reduced && active && 'is-shown']}>
				{#if section.headline}
					<h2 class="close__headline">{section.headline}</h2>
				{/if}
				{#if section.body}
					<p class="close__body"><RichText text={section.body} /></p>
				{/if}
				{#if section.dek}
					<p class="close__body"><RichText text={section.dek} /></p>
				{/if}
				{#if section.cta_label}
					<a
						class="close__cta"
						href={section.cta_href || '#download-report'}
						style:--cta-bg="url({assetUrl('/media/figma/nav/btn-download.svg')})"
					>
						<img
							src={assetUrl('/media/figma/nav/icon-download.svg')}
							width="24"
							height="24"
							alt=""
						/>
						<span>{section.cta_label}</span>
					</a>
				{/if}
			</div>
		</div>
	</div>
</SectionShell>

<style>
	.close-bg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center;
		pointer-events: none;
	}

	.close-bg-vignette {
		position: absolute;
		inset: 0;
		background: radial-gradient(
			50% 50% at 50% 50%,
			rgba(0, 0, 0, 0) 0%,
			rgba(0, 0, 0, 0.4) 100%
		);
		pointer-events: none;
	}

	.close {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		/* Bleed past shell__inner padding so the photo reads full-bleed. */
		margin: calc(-1 * var(--space-5)) calc(-1 * var(--gutter)) calc(-1 * var(--space-6));
		width: calc(100% + 2 * var(--gutter));
		min-height: calc(100svh - var(--nav-height));
		padding: var(--space-6) var(--gutter);
		box-sizing: border-box;
	}

	.close__panel {
		position: relative;
		width: min(100%, var(--column));
		opacity: 0;
		/* Fade only on leave — enter is instant so the stroke draw is visible. */
		transition: opacity var(--panel-fade, 0.45s) ease;
	}

	.close__panel.is-in {
		opacity: 1;
		transition: none;
	}

	.close__frame {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.close__frame-path {
		opacity: 0;
		fill: var(--color-cream);
		fill-opacity: 0;
		stroke: var(--color-cream);
		stroke-width: 4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.close__frame-path.is-ready {
		opacity: 1;
		stroke-dasharray: var(--len);
		stroke-dashoffset: var(--len);
	}

	.close__frame-path.is-ready:not(.is-playing):not(.is-static) {
		animation: none;
		fill-opacity: 0;
		stroke: var(--color-cream);
		stroke-dashoffset: var(--len);
	}

	.close__frame-path.is-playing {
		animation:
			close-draw var(--draw-dur) cubic-bezier(0.45, 0, 0.2, 1) forwards,
			close-fill-stroke var(--fill-dur) ease var(--fill-delay) forwards;
	}

	.close__frame-path.is-static {
		opacity: 1;
		fill-opacity: 1;
		stroke-dasharray: none;
		stroke-dashoffset: 0;
		stroke: var(--color-charcoal);
		animation: none;
	}

	.close__content {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-5);
		box-sizing: border-box;
		width: 100%;
		padding: clamp(2.5rem, 6vw, 3.5rem) clamp(2.35rem, 6vw, 3.35rem) clamp(2rem, 5vw, 3rem);
		opacity: 0;
		transform: translate3d(0, 1.5rem, 0);
	}

	.close__content.is-revealing {
		/* Same beat as fill — content fades in with the cream fill. */
		animation: close-content var(--fill-dur) ease var(--fill-delay) forwards;
	}

	.close__content.is-shown {
		animation: none;
		opacity: 1;
		transform: none;
	}

	.close__headline {
		margin: 0;
		font-size: clamp(1.5rem, 1.15rem + 1.2vw, 2.125rem);
		font-weight: var(--fw-bold);
		line-height: 1.25;
		color: var(--color-charcoal);
		text-wrap: balance;
	}

	.close__body {
		margin: 0;
		width: 100%;
		font-size: var(--fs-body);
		font-weight: var(--fw-regular);
		line-height: 1.55;
		color: var(--color-charcoal);
		text-align: left;
		text-wrap: pretty;
	}

	.close__cta {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		align-self: center;
		gap: var(--space-3);
		box-sizing: border-box;
		width: fit-content;
		max-width: 100%;
		min-width: min(20.25rem, 100%);
		min-height: 3.1875rem;
		margin-inline: auto;
		padding: 0 1.2rem;
		border: none;
		background-color: transparent;
		background-image: var(--cta-bg);
		background-position: center;
		background-size: 100% 100%;
		background-repeat: no-repeat;
		color: var(--color-cream);
		font-size: 1rem;
		font-weight: var(--fw-bold);
		line-height: 1;
		text-decoration: none;
		white-space: nowrap;
		transition:
			transform 0.15s ease,
			filter 0.15s ease;
	}

	.close__cta:hover {
		filter: brightness(1.12);
		transform: translateY(-1px);
	}

	.close__cta img {
		width: 1.5rem;
		height: 1.5rem;
		flex: none;
	}

	@keyframes close-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes close-fill-stroke {
		to {
			fill-opacity: 1;
			stroke: var(--color-charcoal);
		}
	}

	@keyframes close-content {
		to {
			opacity: 1;
			transform: translate3d(0, 0, 0);
		}
	}

	@media (max-width: 720px) {
		.close {
			padding: var(--space-5) max(var(--gutter), 0.75rem);
		}

		.close__panel {
			width: min(100%, calc(var(--column) - 0.25rem));
		}

		.close__content {
			gap: var(--space-4);
			padding: 1.65rem 2.35rem 1.5rem;
		}

		.close__headline {
			font-size: clamp(1.35rem, 4.8vw, 1.625rem);
			line-height: 1.2;
		}

		.close__body {
			font-size: clamp(0.9375rem, 2.8vw, 1rem);
			line-height: 1.5;
		}

		.close__cta {
			min-width: 0;
			width: auto;
			max-width: 100%;
			font-size: 0.9375rem;
			padding: 0 1.15rem;
			min-height: 3rem;
		}

		.close__cta img {
			width: 1.375rem;
			height: 1.375rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.close__panel {
			transition: opacity 0.35s ease;
		}

		.close__panel.is-in {
			transition: opacity 0.35s ease;
		}
	}
</style>
