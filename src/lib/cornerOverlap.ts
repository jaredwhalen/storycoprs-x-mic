/** Shared geometry helpers for corner source / quote vs main stage content. */

/** Chart column wrappers used across scrolly sections. */
const CHART_SELECTOR = '[class*="__chart"], .chart, .chart-slide';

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

/** Union of an element’s box and overflowing descendants (quote marks, etc.). */
export function visualRect(el: HTMLElement): DOMRect {
	const base = el.getBoundingClientRect();
	let left = base.left;
	let right = base.right;
	let top = base.top;
	let bottom = base.bottom;

	for (const node of el.querySelectorAll('*')) {
		if (!(node instanceof Element)) continue;
		const r = node.getBoundingClientRect();
		if (r.width < 1 || r.height < 1) continue;
		left = Math.min(left, r.left);
		right = Math.max(right, r.right);
		top = Math.min(top, r.top);
		bottom = Math.max(bottom, r.bottom);
	}

	return new DOMRect(left, top, Math.max(0, right - left), Math.max(0, bottom - top));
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
			// Charts are handled separately with a stricter rule.
			if (child.matches(CHART_SELECTOR)) continue;

			const r = child.getBoundingClientRect();
			if (r.width < 12 || r.height < 12) continue;

			// Wide layout wrappers (comfort/positive/ctr columns) — descend once.
			const mostlyFullWidth = r.width > innerW * 0.82;
			const looksLikeWrapper =
				depth < 2 &&
				mostlyFullWidth &&
				child.children.length > 0 &&
				!child.matches('p, h1, h2, h3, blockquote, figure, table, ul, ol');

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

function chartRects(stage: HTMLElement): DOMRect[] {
	const rects: DOMRect[] = [];
	for (const el of stage.querySelectorAll<HTMLElement>(CHART_SELECTOR)) {
		if (isSkippable(el)) continue;
		const r = el.getBoundingClientRect();
		if (r.width < 12 || r.height < 12) continue;
		rects.push(r);
	}
	return rects;
}

/**
 * True when `el` intersects real stage content — especially `__chart` wrappers.
 * Uses the visual footprint (including overflowing quote marks).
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
	if (!stage || !inner) return false;

	const a = visualRect(el);
	if (a.width < 1 || a.height < 1) return false;

	// Charts: any real intersection collapses the corner (marks often clip the column).
	for (const b of chartRects(stage)) {
		if (rectsOverlap(a, b, 0)) return true;
	}

	// Other body/dek copy: mild inset so empty corner gutters don’t trip.
	for (const b of contentRects(inner)) {
		if (rectsOverlap(a, b, 8)) return true;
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

/**
 * Debug / inspection helper: same focus-line logic as FixedSource, but over
 * every `.stage` (not just `.shell[data-source]`).
 */
export function activeStageByFocusLine(vh: number): HTMLElement | null {
	if (typeof document === 'undefined' || vh <= 0) return null;

	const stages = document.querySelectorAll<HTMLElement>('.stage');
	const focusY = vh * 0.72;
	let best: HTMLElement | null = null;

	for (const el of stages) {
		const pin = el.querySelector<HTMLElement>('.stage__pin') ?? el;
		const r = pin.getBoundingClientRect();
		if (r.top <= focusY && r.bottom > vh * 0.12) {
			best = el;
		}
	}

	if (best) return best;
	return mostVisibleStage(vh);
}
