import fs from 'node:fs';
import path from 'node:path';
import archieml from 'archieml';
import docs from '../google.config.js';

const CWD = process.cwd();

/**
 * Fetch a published Google Doc (ArchieML text) or Sheet (CSV).
 * Docs must be shared so “anyone with the link” can view (export URL).
 */
const fetchGoogle = async ({ id, gid }) => {
	console.log(`fetching… ${id}${gid != null ? ` (gid ${gid})` : ''}`);

	const base = 'https://docs.google.com';
	const post = gid
		? `spreadsheets/u/1/d/${id}/export?format=csv&id=${id}&gid=${gid}`
		: `document/d/${id}/export?format=txt`;
	const url = `${base}/${post}`;

	const response = await fetch(url);
	const text = await response.text();

	if (!response.ok) {
		throw new Error(`Google export failed (${response.status}) for ${id}`);
	}

	/* Login / permission walls return HTML instead of the doc body. */
	if (/^\s*<!DOCTYPE html/i.test(text) || /accounts\.google\.com/i.test(text)) {
		throw new Error(
			`Got an HTML login/permission page for ${id}. Share the doc as “Anyone with the link can view”.`
		);
	}

	if (gid) return text;

	/* Validate ArchieML, but keep the raw fixture for loadCopy(). */
	archieml.load(text);
	return text;
};

for (const d of docs) {
	try {
		const str = await fetchGoogle(d);
		const file = path.join(CWD, d.filepath);
		fs.mkdirSync(path.dirname(file), { recursive: true });
		fs.writeFileSync(file, str.endsWith('\n') ? str : `${str}\n`);
		console.log(`wrote ${d.filepath}`);
	} catch (err) {
		console.error(err);
		process.exitCode = 1;
	}
}
