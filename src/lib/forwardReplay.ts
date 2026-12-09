import type { Attachment } from 'svelte/attachments';

export type ForwardReplayHandlers = {
	/** Run / restart the enter animation (scrolling down into view). */
	play: () => void;
	/** Clear to the pre-enter state after scrolling back up past the element. */
	reset: () => void;
	/** Optional: lock the finished state when scrolled past downward. */
	settle?: () => void;
};

/**
 * Play enter animations only while scrolling **down** into view.
 * Keep the finished look when scrolling past downward.
 * Re-arm (and reset) only after scrolling **back up** past the element.
 */
export function bindForwardReplay(
	handlers: ForwardReplayHandlers,
	opts: { enterRatio?: number; leaveRatio?: number } = {}
): Attachment<HTMLElement> {
	const enterRatio = opts.enterRatio ?? 0.28;
	const leaveRatio = opts.leaveRatio ?? 0.14;

	return (node) => {
		if (typeof IntersectionObserver === 'undefined') {
			handlers.play();
			return;
		}

		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			handlers.play();
			return;
		}

		let armed = true;
		let lastY = window.scrollY;

		const onScroll = () => {
			lastY = window.scrollY;
		};
		window.addEventListener('scroll', onScroll, { passive: true });

		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry) return;
				const y = window.scrollY;
				const goingDown = y >= lastY;
				lastY = y;

				if (entry.isIntersecting && entry.intersectionRatio >= enterRatio) {
					if (goingDown && armed) {
						armed = false;
						handlers.play();
					}
					return;
				}

				if (entry.isIntersecting && entry.intersectionRatio >= leaveRatio) return;

				if (entry.isIntersecting) return;

				const vh = entry.rootBounds?.height ?? window.innerHeight;
				const rect = entry.boundingClientRect;

				if (rect.top >= vh) {
					// Below the viewport → scrolled back up past; re-arm for next forward pass.
					armed = true;
					handlers.reset();
				} else if (rect.bottom <= 0) {
					// Above the viewport → scrolled past downward; keep finished look.
					armed = false;
					handlers.settle?.();
				}
			},
			{ threshold: [0, leaveRatio, enterRatio, 0.5, 0.75] }
		);

		io.observe(node);

		return () => {
			window.removeEventListener('scroll', onScroll);
			io.disconnect();
		};
	};
}
