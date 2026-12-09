import type { Attachment } from 'svelte/attachments';

export function parseStatValue(raw: string): { target: number; suffix: string } | null {
	const match = raw.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
	if (!match) return null;
	return { target: Number(match[1]), suffix: match[2] ?? '' };
}

/**
 * Ease-out count when scrolling **down** into view.
 * Keeps the final value when scrolling past downward.
 * Resets only after scrolling **back up** past the section, so the next
 * downward pass can replay.
 */
export function bindCountUp(
	value: string,
	setDisplay: (next: string) => void
): Attachment<HTMLElement> {
	return (node) => {
		const parsed = parseStatValue(value);
		if (!parsed) {
			setDisplay(value);
			return;
		}

		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setDisplay(value);
			return;
		}

		const { target, suffix } = parsed;
		const zero = `0${suffix}`;
		const final = `${target}${suffix}`;
		/** Armed until this downward visit plays; re-armed only after scrolling up past. */
		let armed = true;
		let raf = 0;
		let lastY = window.scrollY;

		const stop = () => {
			if (raf) cancelAnimationFrame(raf);
			raf = 0;
		};

		const reset = () => {
			stop();
			armed = true;
			setDisplay(zero);
		};

		const run = () => {
			if (!armed) return;
			armed = false;
			const t0 = performance.now();
			const dur = 700;
			const tick = (now: number) => {
				const t = Math.min(1, (now - t0) / dur);
				const eased = 1 - (1 - t) ** 3;
				setDisplay(`${Math.round(target * eased)}${suffix}`);
				if (t < 1) raf = requestAnimationFrame(tick);
				else raf = 0;
			};
			raf = requestAnimationFrame(tick);
		};

		setDisplay(zero);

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

				if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
					// Only count while scrolling forward through the page.
					if (goingDown) run();
					return;
				}

				if (entry.isIntersecting) return;

				const vh = entry.rootBounds?.height ?? window.innerHeight;
				const rect = entry.boundingClientRect;

				if (rect.top >= vh) {
					// Below the viewport → scrolled back up past the section.
					reset();
				} else if (rect.bottom <= 0) {
					// Above the viewport → scrolled past downward; keep final value.
					stop();
					armed = false;
					setDisplay(final);
				}
			},
			{ threshold: [0, 0.35, 0.5, 0.75] }
		);
		io.observe(node);

		return () => {
			window.removeEventListener('scroll', onScroll);
			io.disconnect();
			stop();
		};
	};
}
