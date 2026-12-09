<script lang="ts">
	import {
		EXPERIMENT_AVATAR_OBJECT_FIT,
		EXPERIMENT_CARD_IDS,
		EXPERIMENT_FRAME_COLORS,
		EXPERIMENT_RING_COLORS,
		EXPERIMENT_STILLS,
		experimentAvatarObjectPosition,
		experimentCardObjectPosition,
		type ExperimentCardId
	} from '#lib/experimentMedia.ts';
	import { EXPERIMENT_FRAMES, morphExperimentFrame } from '#lib/experimentFrames.ts';
	import { experimentBridge } from '#lib/experimentBridge.svelte.ts';
	import { assetUrl } from '#lib/paths.ts';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	type Rect = { top: number; left: number; width: number; height: number };

	type Clone = Rect & {
		id: ExperimentCardId;
		morph: number;
		path: string;
		ring: string;
		strokeWidth: number;
		settled: boolean;
		/** Use CSS avatar twin (matches chart) instead of SVG frame morph. */
		asAvatar: boolean;
	};

	type Frame = {
		reduced: boolean;
		p: number;
		morph: number;
		sourceO: number;
		playO: number;
		avatarO: number;
		clones: Clone[];
	};

	const EMPTY: Frame = {
		reduced: false,
		p: 0,
		morph: 0,
		sourceO: 1,
		playO: 1,
		avatarO: 0,
		clones: []
	};

	/** Bridge progress where source cards hard-cut and clones take over. */
	const CUT = 0.1;

	function clamp(n: number, min = 0, max = 1) {
		return Math.min(max, Math.max(min, n));
	}

	function mapRange(p: number, from: number, to: number) {
		return clamp((p - from) / Math.max(0.001, to - from));
	}

	function readRect(el: Element | null): Rect | null {
		if (!el) return null;
		const r = el.getBoundingClientRect();
		if (r.width < 1 || r.height < 1) return null;
		return { top: r.top, left: r.left, width: r.width, height: r.height };
	}

	/** Document-space rect (top is page Y) so morph paths don’t chase viewport scroll. */
	function readDocRect(el: Element | null, y: number): Rect | null {
		const r = readRect(el);
		if (!r) return null;
		return { ...r, top: r.top + y };
	}

	function lerp(a: number, b: number, t: number) {
		return a + (b - a) * t;
	}

	function lerpRect(a: Rect, b: Rect, t: number): Rect {
		return {
			top: lerp(a.top, b.top, t),
			left: lerp(a.left, b.left, t),
			width: lerp(a.width, b.width, t),
			height: lerp(a.height, b.height, t)
		};
	}

	/** Convert a document-space rect to a fixed/viewport rect at scroll y. */
	function toViewport(doc: Rect, y: number): Rect {
		return { ...doc, top: doc.top - y };
	}

	function hexToRgb(hex: string): [number, number, number] {
		const h = hex.replace('#', '');
		return [
			parseInt(h.slice(0, 2), 16),
			parseInt(h.slice(2, 4), 16),
			parseInt(h.slice(4, 6), 16)
		];
	}

	function lerpHex(a: string, b: string, t: number): string {
		const [ar, ag, ab] = hexToRgb(a);
		const [br, bg, bb] = hexToRgb(b);
		const r = Math.round(lerp(ar, br, t));
		const g = Math.round(lerp(ag, bg, t));
		const bl = Math.round(lerp(ab, bb, t));
		return `rgb(${r} ${g} ${bl})`;
	}

	function navHeightPx(): number {
		const probed = document.querySelector('header, .nav')?.getBoundingClientRect().height;
		if (probed && probed > 0) return probed;
		return 80;
	}

	function computeBridge(vh: number, y: number): number {
		const experiment = document.getElementById('experiment-setup');
		const chart = document.getElementById('positive-difference');
		if (!experiment || !chart) return 0;

		const experimentRange = Math.max(1, experiment.offsetHeight - vh);
		const experimentDocTop = experiment.getBoundingClientRect().top + y;
		const chartDocTop = chart.getBoundingClientRect().top + y;
		const nav = navHeightPx();

		const startAt = experimentDocTop + experimentRange * 0.55;
		/*
		 * End deep enough into the chart stage that PositiveDifference’s enter
		 * reveal (--in-chart) can reach 1 before clones dismiss. The combined
		 * 9→10 stage is taller, so a shallow endAt made bridge p finish while
		 * the chart was still half-faded.
		 */
		const endAt = chartDocTop - nav + vh * 0.58;
		const span = Math.max(1, endAt - startAt);
		return clamp((y - startAt) / span);
	}

	/** Live opacity of the chart panel — clones must outlast this fade-in. */
	function chartPanelOpacity(): number {
		const el = document.querySelector('#positive-difference .positive__chart');
		if (!el) return 0;
		const o = Number(getComputedStyle(el).opacity);
		return Number.isFinite(o) ? o : 0;
	}

	function readLiveDocRects(
		selector: (id: ExperimentCardId) => string,
		y: number,
		prev: Partial<Record<ExperimentCardId, Rect>> = {}
	): Partial<Record<ExperimentCardId, Rect>> {
		const next: Partial<Record<ExperimentCardId, Rect>> = { ...prev };
		for (const id of EXPERIMENT_CARD_IDS) {
			const rect = readDocRect(document.querySelector(selector(id)), y);
			if (rect) next[id] = rect;
		}
		return next;
	}

	/**
	 * Source cards are in normal document flow — freeze their page Y at CUT so the
	 * morph origin stays put. Chart avatars live inside a sticky pin, so their page Y
	 * changes while stuck; those destinations must stay LIVE viewport rects or clones
	 * drift upward through the tall 9→11 stage.
	 */
	let sourceCache: Partial<Record<ExperimentCardId, Rect>> = {};
	let sourcesFrozen = false;

	// Refresh while p < CUT; on first p >= CUT freeze source page positions only.
	$effect.pre(() => {
		const y = scrollY.current;
		const vh = innerHeight.current;
		if (y == null || vh == null || vh <= 0) return;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			sourcesFrozen = false;
			return;
		}

		const p = computeBridge(vh, y);

		if (p < CUT) {
			sourcesFrozen = false;
			sourceCache = readLiveDocRects((id) => `[data-experiment-card="${id}"]`, y, sourceCache);
			return;
		}

		if (!sourcesFrozen) {
			// Opacity 0 does not remove layout — last-chance live read, then freeze sources.
			sourceCache = readLiveDocRects((id) => `[data-experiment-card="${id}"]`, y, sourceCache);
			sourcesFrozen = true;
		}
	});

	const frame = $derived.by((): Frame => {
		const y = scrollY.current;
		const vh = innerHeight.current;
		if (typeof document === 'undefined' || y == null || vh == null || vh <= 0) return EMPTY;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			const chart = document.getElementById('positive-difference');
			const inChart = !!chart && chart.getBoundingClientRect().top < vh * 0.85;
			return {
				reduced: true,
				p: inChart ? 1 : 0,
				morph: 1,
				sourceO: inChart ? 0 : 1,
				playO: inChart ? 0 : 1,
				avatarO: inChart ? 1 : 0,
				clones: []
			};
		}

		const p = computeBridge(vh, y);
		const cache = sourceCache;

		/*
		 * Hard cut at CUT — no source fade (that caused the flash).
		 * Same frame: sources vanish, clones appear at frozen source rects.
		 * Clones hold at the live sticky targets until chart avatars are fully opaque.
		 */
		const cut = p >= CUT;
		const sourceO = cut ? 0 : 1;
		const playO = cut ? 0 : 1;
		const morph = mapRange(p, CUT, 0.82);
		/** Avatars reach full opacity here; clones stay until the chart panel is opaque too. */
		const AVATAR_FULL = 0.9;
		const CLONE_HOLD_END = 0.98;
		const avatarO = mapRange(p, 0.78, AVATAR_FULL);
		const chartO = chartPanelOpacity();
		const holdClones =
			cut && (avatarO < 1 || chartO < 0.995 || p < CLONE_HOLD_END);

		const clones: Clone[] = [];
		if (holdClones) {
			const t = morph;
			const settled = t >= 1;
			for (const id of EXPERIMENT_CARD_IDS) {
				const liveTarget = readRect(document.querySelector(`[data-chart-avatar="${id}"]`));
				const fromDoc =
					cache[id] ??
					readDocRect(document.querySelector(`[data-experiment-card="${id}"]`), y);
				if (!fromDoc || !liveTarget) continue;

				/*
				 * Source: frozen document rect → viewport (cards scroll away normally).
				 * Dest: always live viewport rect (sticky avatars; frozen page Y drifts).
				 */
				const fromView = toViewport(fromDoc, y);
				const rect = settled ? liveTarget : lerpRect(fromView, liveTarget, t);

				const morphT = settled ? 1 : t;
				const frameDef = EXPERIMENT_FRAMES[id];
				/*
				 * Near the end of the path morph the box is already ~square — switch to a
				 * CSS twin of ChartBars avatars so stroke width + object-position match
				 * before the final handoff (avoids the settle jump).
				 */
				const asAvatar = settled || morphT > 0.82;
				clones.push({
					id,
					...rect,
					morph: morphT,
					path: morphExperimentFrame(id, morphT),
					ring: asAvatar
						? EXPERIMENT_RING_COLORS[id]
						: lerpHex(EXPERIMENT_FRAME_COLORS[id], EXPERIMENT_RING_COLORS[id], t),
					strokeWidth: asAvatar ? 3 : lerp(frameDef.strokeWidth, 3, t),
					settled,
					asAvatar
				});
			}
		}

		return {
			reduced: false,
			p,
			morph,
			sourceO,
			playO,
			avatarO,
			clones
		};
	});

	// Apply CSS vars before paint so source hard-cut and clones share a frame.
	$effect.pre(() => {
		const f = frame;
		experimentBridge.p = f.p;
		const root = document.documentElement;
		root.style.setProperty('--experiment-bridge-p', String(f.p));
		root.style.setProperty('--experiment-card-o', String(f.sourceO));
		root.style.setProperty('--experiment-play-o', String(f.playO));
		root.style.setProperty('--chart-avatar-o', String(f.avatarO));
	});

	$effect(() => {
		return () => {
			experimentBridge.p = 0;
			const root = document.documentElement;
			for (const key of [
				'--experiment-bridge-p',
				'--experiment-card-o',
				'--experiment-play-o',
				'--chart-avatar-o'
			]) {
				root.style.removeProperty(key);
			}
		};
	});
</script>

{#if frame.clones.length > 0}
	<div class="bridge" aria-hidden="true">
		{#each frame.clones as clone (clone.id)}
			{@const frameDef = EXPERIMENT_FRAMES[clone.id]}
			{@const clipId = `bridge-clip-${clone.id}`}
			{@const still = assetUrl(EXPERIMENT_STILLS[clone.id])}
			{@const avatarPosition = experimentAvatarObjectPosition(clone.id)}
			{@const cardPosition = experimentCardObjectPosition(clone.id)}
			{#if clone.asAvatar}
				<!-- CSS twin of ChartBars .row__avatar — same stroke + crop, no handoff jump -->
				<div
					class="bridge__clone bridge__clone--avatar"
					style:top="{clone.top}px"
					style:left="{clone.left}px"
					style:width="{clone.width}px"
					style:height="{clone.height}px"
					style:border-color={clone.ring}
				>
					<img
						src={still}
						alt=""
						style:object-fit={EXPERIMENT_AVATAR_OBJECT_FIT}
						style:object-position={avatarPosition}
					/>
				</div>
			{:else}
				<div
					class="bridge__clone bridge__clone--frame"
					style:top="{clone.top}px"
					style:left="{clone.left}px"
					style:width="{clone.width}px"
					style:height="{clone.height}px"
				>
					<!-- Same structure as Section 8 cards: cover photo outside stretched SVG -->
					<img
						src={still}
						alt=""
						class="bridge__photo"
						style:object-fit={EXPERIMENT_AVATAR_OBJECT_FIT}
						style:object-position={cardPosition}
						style:clip-path={`url(#${clipId})`}
					/>
					<svg
						class="bridge__svg"
						viewBox={frameDef.viewBox}
						preserveAspectRatio="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<defs>
							<clipPath id={clipId} clipPathUnits="objectBoundingBox">
								<path
									d={clone.path}
									transform="scale({1 / frameDef.width}, {1 / frameDef.height})"
								/>
							</clipPath>
						</defs>
						<path
							d={clone.path}
							fill="none"
							stroke={clone.ring}
							stroke-width={clone.strokeWidth}
							stroke-linecap="round"
							stroke-linejoin="round"
							vector-effect="non-scaling-stroke"
						/>
					</svg>
				</div>
			{/if}
		{/each}
	</div>
{/if}

<style>
	.bridge {
		position: fixed;
		inset: 0;
		z-index: 41;
		pointer-events: none;
	}

	.bridge__clone {
		position: fixed;
		box-sizing: border-box;
		overflow: visible;
		background: transparent;
	}

	.bridge__clone--frame {
		overflow: visible;
	}

	/* Pixel-match ChartBars .row__avatar at handoff */
	.bridge__clone--avatar {
		overflow: hidden;
		border-radius: 50%;
		border: 3px solid var(--color-charcoal);
		background: var(--color-cream);
	}

	.bridge__clone--avatar img {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		box-sizing: border-box;
		object-fit: cover;
		object-position: center 22%;
	}

	.bridge__photo {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: cover;
		object-position: center top;
		border: 0;
	}

	.bridge__svg {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
</style>
