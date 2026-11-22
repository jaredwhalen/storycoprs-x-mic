<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Attachment } from 'svelte/attachments';

	let {
		as = 'div',
		delay = 0,
		y = 28,
		once = false,
		stagger = false,
		children,
		class: className = ''
	}: {
		as?: 'div' | 'section' | 'li' | 'span';
		delay?: number;
		y?: number;
		once?: boolean;
		/** Stagger direct children with CSS --reveal-i */
		stagger?: boolean;
		children?: Snippet;
		class?: string;
	} = $props();

	let visible = $state(false);

	const observe: Attachment<HTMLElement> = (element) => {
		const reduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reduced) {
			visible = true;
			return;
		}

		const io = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (entry.isIntersecting) {
						visible = true;
						if (once) io.unobserve(element);
					} else if (!once) {
						visible = false;
					}
				}
			},
			{ threshold: 0.18, rootMargin: '0px 0px -8% 0px' }
		);

		io.observe(element);
		return () => io.disconnect();
	};
</script>

<svelte:element
	this={as}
	{@attach observe}
	class={['reveal', { 'reveal--on': visible, 'reveal--stagger': stagger }, className]}
	style:--reveal-delay="{delay}ms"
	style:--reveal-y="{y}px"
>
	{#if children}
		{@render children()}
	{/if}
</svelte:element>

<style>
	.reveal {
		opacity: 0;
		transform: translate3d(0, var(--reveal-y, 28px), 0);
		transition:
			opacity 700ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 700ms cubic-bezier(0.22, 1, 0.36, 1);
		transition-delay: var(--reveal-delay, 0ms);
		will-change: opacity, transform;
	}

	.reveal--on {
		opacity: 1;
		transform: translate3d(0, 0, 0);
	}

	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li)) {
		opacity: 0;
		transform: translate3d(0, 18px, 0);
		transition:
			opacity 620ms cubic-bezier(0.22, 1, 0.36, 1),
			transform 620ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.reveal--on.reveal--stagger
		:global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li)) {
		opacity: 1;
		transform: none;
	}

	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(1)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 40ms);
	}
	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(2)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 110ms);
	}
	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(3)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 180ms);
	}
	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(4)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 250ms);
	}
	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(5)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 320ms);
	}
	.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li):nth-child(6)) {
		transition-delay: calc(var(--reveal-delay, 0ms) + 390ms);
	}

	@media (prefers-reduced-motion: reduce) {
		.reveal,
		.reveal--stagger :global(:where(.reveal-child, li, .quote, .stat, .experiment__card, .columns > li)) {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
