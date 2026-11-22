/**
 * Google Doc → ArchieML fetch stub.
 *
 * Planned production flow:
 * 1. Publish (or export) the copy Google Doc as plain text / ArchieML.
 * 2. Fetch via a build-time script or CI step (API key / published URL).
 * 3. Write the raw text to `src/content/copy.aml` (or `static/content/copy.aml`).
 * 4. `loadCopy()` parses that file at build/prerender time.
 *
 * Until credentials + doc ID exist, the site loads the local fixture only.
 */

export type FetchDocOptions = {
	/** Google Doc ID from the URL */
	docId?: string;
	/** Optional published plain-text URL if the doc is “published to web” */
	publishedUrl?: string;
};

/**
 * Stub: does not call the network. Returns null so callers fall back to the local fixture.
 * Replace the body with a real fetch (Docs API or published URL) when wiring production copy.
 */
/** Server/build only — do not import from client components. */
export async function fetchGoogleDocArchieMl(
	_options: FetchDocOptions = {}
): Promise<string | null> {
	// Example (not active):
	// const res = await fetch(options.publishedUrl!);
	// if (!res.ok) throw new Error(`Doc fetch failed: ${res.status}`);
	// return await res.text();

	return null;
}
