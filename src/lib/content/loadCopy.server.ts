import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import archieml from 'archieml';
import type { SiteCopy } from './types';
import { fetchGoogleDocArchieMl } from './fetchDoc';

const FIXTURE_PATH = join(process.cwd(), 'src/content/copy.aml');

/**
 * Load site copy: try Google Doc stub (no-op for now), then local ArchieML fixture.
 * Call only from server / prerender load functions — uses `node:fs`.
 */
export async function loadCopy(): Promise<SiteCopy> {
	const remote = await fetchGoogleDocArchieMl({
		docId: process.env.COPY_GOOGLE_DOC_ID,
		publishedUrl: process.env.COPY_PUBLISHED_URL
	});

	const raw = remote ?? (await readFile(FIXTURE_PATH, 'utf8'));
	const parsed = archieml.load(raw) as SiteCopy;

	return normalizeCopy(parsed);
}

/** Coerce ArchieML string flags and ensure arrays exist. */
function normalizeCopy(copy: SiteCopy): SiteCopy {
	const sections = (copy.sections ?? []).map((section) => ({
		...section,
		background: truthy(section.background),
		cta_href: usableHref(section.cta_href),
		quotes: (section.quotes ?? []).map((q) => ({
			...q,
			featured: truthy(q.featured)
		})),
		bars: (section.bars ?? []).map((b) => ({
			...b,
			highlight: truthy(b.highlight),
			value: typeof b.value === 'string' ? Number(b.value) : b.value
		})),
		cards: (section.cards ?? []).map((c) => ({
			...c,
			href: usableHref(c.href)
		})),
		markets: (section.markets ?? []).map((m) => ({
			...m,
			cta_href: usableHref(m.cta_href) || '#'
		}))
	}));

	return {
		...copy,
		sections,
		videos: (copy.videos ?? []).map((video) => ({
			...video,
			src: usableHref(video.src),
			poster: usableHref(video.poster)
		})),
		nav: copy.nav ?? {},
		videos_page: copy.videos_page ?? {}
	};
}

/** Drop ArchieML quote artifacts and placeholder-only hrefs so prerender does not crawl them. */
function usableHref(value: string | undefined): string {
	if (!value) return '';
	const trimmed = value.trim().replace(/^['"]|['"]$/g, '');
	if (!trimmed || trimmed.startsWith('[Placeholder')) return '';
	return trimmed;
}

function truthy(value: unknown): boolean {
	if (typeof value === 'boolean') return value;
	if (typeof value === 'string') {
		const v = value.trim().toLowerCase();
		return v === 'true' || v === 'yes' || v === '1';
	}
	return Boolean(value);
}
