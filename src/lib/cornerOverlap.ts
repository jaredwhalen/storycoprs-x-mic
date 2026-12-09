/** Shared geometry helpers for corner source / quote vs main stage content. */

export function rectsOverlap(
	a: DOMRectReadOnly,
	b: DOMRectReadOnly,
	/** Shrink each rect before comparing — positive = less aggressive. */
	inset = 0
): boolean {
	const aL = a.left + inset;
	const aR = a.right - inset;
	const aT = a.top + inset;
	const aB = a.bottom - inset;
	const bL = b.left + inset;
	const bR = b.right - inset;
	const bT = b.top + inset;
	const bB = b.bottom - inset;

	if (aR <= aL || aB <= aT || bR <= bL || bB <= bT) return false;

	return !(aR <= bL || aL >= bR || aB <= bT || aT >= bB);
}

function isSkippable(el: HTMLElement): boolean {
	if (el.closest('.cycling-quote, .fixed-source, .cycling-quote__footprint')) return true;
	if (el.getAttribute('aria-hidden') === 'true' && !el.textContent?.trim()) return true;
	const style = getComputedStyle(el);
	if (style.display === 'none' || style.visibility === 'hidden') return true;
	if (Number(style.opacity) < 0.05) return true;
	return false;
}

/**
 * Concrete content boxes inside `.shell__inner` — not the inner’s own
 * bounding box (that full column almost always hits the corners).
 */
function contentRects(inner: HTMLElement): DOMRect[] {
	const rects: DOMRect[] = [];
	const innerW = inner.getBoundingClientRect().width;

	const walk = (el: HTMLElement, depth: number) => {
		for (const child of el.children) {
			if (!(child instanceof HTMLElement)) continue;
			if (isSkippable(child)) continue;

			const r = child.getBoundingClientRect();
			if (r.width < 12 || r.height < 12) continue;

			// Wide layout wrappers (comfort/positive/ctr columns) — descend once.
			const mostlyFullWidth = r.width > innerW * 0.82;
			const looksLikeWrapper =
				depth < 2 && mostlyFullWidth && child.children.length > 0 && !child.matches('p, h1, h2, h3, blockquote, figure, table, ul, ol');

			if (looksLikeWrapper) {
				walk(child, depth + 1);
				continue;
			}

			rects.push(r);
		}
	};

	walk(inner, 0);
	return rects;
}

/**
 * True when `el` intersects real stage content (body/chart blocks), not just
 * empty corner space inside the shell column.
 */
export function overlapsMainContent(
	el: HTMLElement | null | undefined,
	host?: HTMLElement | null
): boolean {
	if (!el || typeof document === 'undefined') return false;

	const stage =
		host?.closest<HTMLElement>('.stage') ?? el.closest<HTMLElement>('.stage') ?? null;
	const inner =
		stage?.querySelector<HTMLElement>('.shell__inner') ??
		host?.querySelector?.('.shell__inner') ??
		null;
	if (!inner) return false;

	const a = el.getBoundingClientRect();
	if (a.width < 1 || a.height < 1) return false;

	// Inset the footprint so a grazing touch on padding doesn’t collapse the corner.
	const inset = 12;
	for (const b of contentRects(inner)) {
		if (rectsOverlap(a, b, inset)) return true;
	}
	return false;
}

/**
 * Most-visible stage pin on screen (FixedSource-style), used when the
 * overlay isn’t nested inside a particular stage.
 */
export function mostVisibleStage(vh: number): HTMLElement | null {
	if (typeof document === 'undefined' || vh <= 0) return null;

	const stages = document.querySelectorAll<HTMLElement>('.stage');
	let best: HTMLElement | null = null;
	let bestVisible = 0;

	for (const el of stages) {
		const pin = el.querySelector<HTMLElement>('.stage__pin') ?? el;
		const r = pin.getBoundingClientRect();
		const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
		if (visible > bestVisible) {
			bestVisible = visible;
			best = el;
		}
	}

	if (!best || bestVisible < vh * 0.12) return null;
	return best;
}
