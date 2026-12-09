export type MarkTone = 'bold' | 'charcoal' | 'oxblood' | 'olive' | 'uncertain' | 'obstructed';

export type MarkSpec = {
	phrase: string;
	tone: MarkTone;
};

export type Segment = {
	text: string;
	tone?: MarkTone;
};

/** True when copy contains HTML tags (e.g. `<strong>`, `<em>`, `<a href>`, `<br>`, `</p>`). */
export function containsHtml(text: string | undefined): boolean {
	return !!text && /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/i.test(text);
}

/**
 * Split copy into plain / emphasized segments by matching known phrases (case-insensitive,
 * first occurrence each). Prefer authoring `<strong>` / `<mark class="mark mark--…">` in
 * ArchieML so copy edits stay in sync; use phrase marks only for legacy plain strings.
 */
export function segmentText(text: string | undefined, marks: MarkSpec[] = []): Segment[] {
	if (!text) return [];
	if (marks.length === 0) return [{ text }];

	const lower = text.toLowerCase();
	const hits: { start: number; end: number; tone: MarkTone }[] = [];

	for (const mark of marks) {
		const start = lower.indexOf(mark.phrase.toLowerCase());
		if (start === -1) continue;
		const end = start + mark.phrase.length;
		if (hits.some((h) => start < h.end && end > h.start)) continue;
		hits.push({ start, end, tone: mark.tone });
	}

	hits.sort((a, b) => a.start - b.start);

	const segments: Segment[] = [];
	let cursor = 0;
	for (const hit of hits) {
		if (hit.start > cursor) segments.push({ text: text.slice(cursor, hit.start) });
		segments.push({ text: text.slice(hit.start, hit.end), tone: hit.tone });
		cursor = hit.end;
	}
	if (cursor < text.length) segments.push({ text: text.slice(cursor) });
	return segments;
}

/** Split "Candice, 29, Alabama · Uncertain" into person + segment tag. */
export function splitAttribution(attribution: string | undefined): {
	who: string;
	segment: string;
} {
	if (!attribution) return { who: '', segment: '' };
	const [who, segment] = attribution.split('·').map((part) => part.trim());
	return { who: who ?? '', segment: segment ?? '' };
}
