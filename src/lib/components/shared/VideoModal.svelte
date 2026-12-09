<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import VideoPlayer from '#lib/components/shared/VideoPlayer.svelte';

	let {
		open = $bindable(false),
		src,
		poster,
		caption,
		title = 'Story video',
		shareUrl,
		onclose
	}: {
		open?: boolean;
		src: string;
		poster?: string;
		caption?: string;
		title?: string;
		shareUrl?: string;
		onclose?: () => void;
	} = $props();

	let closeBtnEl = $state<HTMLButtonElement | null>(null);
	let restoreFocusEl = $state<HTMLElement | null>(null);

	/** Escape sticky `overflow: hidden` / transformed ancestors so fixed covers the viewport. */
	const portal: Attachment<HTMLDivElement> = (node) => {
		document.body.appendChild(node);
		return () => {
			node.remove();
		};
	};

	function close() {
		open = false;
		onclose?.();
	}

	function onBackdropPointerdown(event: PointerEvent) {
		if (event.target === event.currentTarget) close();
	}

	function onWindowKeydown(event: KeyboardEvent) {
		if (!open || event.key !== 'Escape') return;
		event.preventDefault();
		close();
	}

	$effect(() => {
		if (!open || typeof document === 'undefined') return;

		restoreFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
		const prevOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';

		const t = requestAnimationFrame(() => closeBtnEl?.focus());

		return () => {
			cancelAnimationFrame(t);
			document.body.style.overflow = prevOverflow;
			restoreFocusEl?.focus();
			restoreFocusEl = null;
		};
	});
</script>

<svelte:window onkeydown={onWindowKeydown} />

{#if open}
	<div
		class="modal"
		role="presentation"
		{@attach portal}
		onpointerdown={onBackdropPointerdown}
	>
		<div
			class="modal__panel"
			role="dialog"
			aria-modal="true"
			aria-label={title}
			tabindex="-1"
		>
			<button
				bind:this={closeBtnEl}
				type="button"
				class="modal__close"
				aria-label="Close video"
				onclick={close}
			>
				<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
					<path
						fill="currentColor"
						d="M6.4 6.4a1 1 0 0 1 1.4 0L12 10.6l4.2-4.2a1 1 0 1 1 1.4 1.4L13.4 12l4.2 4.2a1 1 0 0 1-1.4 1.4L12 13.4l-4.2 4.2a1 1 0 0 1-1.4-1.4L10.6 12 6.4 7.8a1 1 0 0 1 0-1.4z"
					/>
				</svg>
			</button>

			<div class="modal__player">
				{#key src}
					<VideoPlayer {src} {poster} {caption} {title} {shareUrl} autoplay />
				{/key}
			</div>
		</div>
	</div>
{/if}

<style>
	.modal {
		position: fixed;
		inset: 0;
		z-index: 200;
		display: grid;
		place-items: center;
		padding: var(--space-5) var(--gutter);
		background: rgba(0, 0, 0, 0.72);
	}

	.modal__panel {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: min(100%, calc(85svh * 9 / 16));
		max-height: 100%;
	}

	.modal__close {
		position: absolute;
		top: -0.25rem;
		right: -0.25rem;
		z-index: 2;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--radius-pill);
		background: rgba(245, 240, 232, 0.95);
		color: var(--color-charcoal);
		cursor: pointer;
		box-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
		transform: translate(50%, -50%);
	}

	.modal__close:hover {
		background: var(--color-white);
	}

	.modal__close:focus-visible {
		outline: 2px solid var(--color-olive);
		outline-offset: 3px;
	}

	.modal__player {
		width: 100%;
		max-height: min(85svh, 100%);
	}

	@media (max-width: 480px) {
		.modal__close {
			top: var(--space-2);
			right: var(--space-2);
			transform: none;
		}
	}
</style>
