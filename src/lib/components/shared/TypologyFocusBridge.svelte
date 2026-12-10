<script lang="ts">
	import { bridgeStartFraction, typologyBridge } from '#lib/bridge.svelte.ts';
	import { assetUrl } from '#lib/paths.ts';
	import { typologyAccent, type TypologyId } from '#lib/typology.ts';
	import { innerHeight, scrollY } from 'svelte/reactivity/window';

	/** Focus cards that morph into Section 4 chips. */
	const FOCUS_IDS = ['uncertain', 'obstructed'] as const satisfies readonly TypologyId[];

	const LABELS: Record<(typeof FOCUS_IDS)[number], string> = {
		uncertain: 'Uncertain',
		obstructed: 'Obstructed'
	};

	const ICONS: Record<(typeof FOCUS_IDS)[number], string> = {
		uncertain: '/media/typology/Uncertain.svg',
		obstructed: '/media/typology/Obstructed.svg'
	};

	/** Tunable bridge windows (bridge progress 0→1). */
	const FADE_END = 0.18;
	const MORPH_FROM = 0.05;
	const MORPH_TO = 0.7;
	const DROP_FROM = 0.65;

	type Rect = { top: number; left: number; width: number; height: number };

	type Clone = {
		id: (typeof FOCUS_IDS)[number];
		top: number;
		left: number;
		width: number;
		height: number;
		/** Icon edge length in px — lerped from card icon → chip icon. */
		iconSize: number;
		morph: number;
	};

	type BridgeFrame = {
		reduced: boolean;
		p: number;
		morph: number;
		fade: number;
		drop: number;
		sourceO: number;
		chipO: number;
		clones: Clone[];
	};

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

	function lerp(a: number, b: number, t: number) {
		return a + (b - a) * t;
	}

	/** Ease icon shrink so it doesn’t dump most of its size in the first frames. */
	function easeInOutCubic(t: number) {
		return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
	}

	function lerpRect(a: Rect, b: Rect, t: number): Rect {
		return {
			top: lerp(a.top, b.top, t),
			left: lerp(a.left, b.left, t),
			width: lerp(a.width, b.width, t),
			height: lerp(a.height, b.height, t)
		};
	}

	function navHeightPx(): number {
		const probed = document.querySelector('header, .nav')?.getBoundingClientRect().height;
		if (probed && probed > 0) return probed;
		return 80;
	}

	function computeBridge(vh: number, y: number): number {
		const typ = document.getElementById('typology');
		const focus = document.getElementById('focus-groups');
		if (!typ || !focus) return 0;

		const typRect = typ.getBoundingClientRect();
		const focusRect = focus.getBoundingClientRect();
		const typRange = Math.max(1, typ.offsetHeight - vh);
		const typDocTop = typRect.top + y;
		const focusDocTop = focusRect.top + y;
		const nav = navHeightPx();

		const startAt = typDocTop + typRange * bridgeStartFraction();
		const endAt = focusDocTop - nav;
		const span = Math.max(1, endAt - startAt);
		return clamp((y - startAt) / span);
	}

	const EMPTY: BridgeFrame = {
		reduced: false,
		p: 0,
		morph: 0,
		fade: 1,
		drop: 0,
		sourceO: 1,
		chipO: 0,
		clones: []
	};

	const frame = $derived.by((): BridgeFrame => {
		const y = scrollY.current;
		const vh = innerHeight.current;
		if (typeof document === 'undefined' || y == null || vh == null || vh <= 0) return EMPTY;

		const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (reduced) {
			return {
				reduced: true,
				p: 1,
				morph: 1,
				fade: 1,
				drop: 1,
				sourceO: 1,
				chipO: 1,
				clones: []
			};
		}

		const p = computeBridge(vh, y);
		const morph = mapRange(p, MORPH_FROM, MORPH_TO);
		const fade = 1 - mapRange(p, 0, FADE_END);
		const drop = mapRange(p, DROP_FROM, 1);
		/* Brief crossfade so the handoff isn’t a hard cut as morph begins/ends. */
		const sourceO = 1 - mapRange(morph, 0, 0.06);
		const chipO = mapRange(morph, 0.94, 1);
		const active = p > 0 && morph > 0 && morph < 1;
		const iconMorph = easeInOutCubic(morph);

		const clones: Clone[] = [];
		if (active) {
			for (const id of FOCUS_IDS) {
				const source = readRect(document.querySelector(`[data-typology-id="${id}"]`));
				const target = readRect(document.querySelector(`[data-chip-id="${id}"]`));
				const sourceIcon = readRect(
					document.querySelector(`[data-typology-id="${id}"] .card__icon`)
				);
				const targetIcon = readRect(
					document.querySelector(`[data-chip-id="${id}"] .typology-chip__icon`)
				);
				if (!source || !target) continue;
				const fromIcon = sourceIcon?.width ?? Math.max(1, source.width - 16);
				const toIcon = targetIcon?.width ?? 36;
				clones.push({
					id,
					...lerpRect(source, target, morph),
					iconSize: lerp(fromIcon, toIcon, iconMorph),
					morph
				});
			}
		}

		return { reduced, p, morph, fade, drop, sourceO, chipO, clones };
	});

	$effect(() => {
		const f = frame;
		typologyBridge.p = f.p;
		typologyBridge.morph = f.morph;
		typologyBridge.reduced = f.reduced;
		const root = document.documentElement;
		root.style.setProperty('--bridge-p', String(f.p));
		root.style.setProperty('--bridge-fade', String(f.fade));
		root.style.setProperty('--bridge-morph', String(f.morph));
		root.style.setProperty('--bridge-drop', String(f.drop));
		root.style.setProperty('--bridge-source-o', String(f.sourceO));
		root.style.setProperty('--bridge-chip-o', String(f.chipO));

		return () => {
			typologyBridge.p = 0;
			typologyBridge.morph = 0;
			typologyBridge.reduced = false;
			for (const key of [
				'--bridge-p',
				'--bridge-fade',
				'--bridge-morph',
				'--bridge-drop',
				'--bridge-source-o',
				'--bridge-chip-o'
			]) {
				root.style.removeProperty(key);
			}
		};
	});
</script>

{#if frame.clones.length > 0}
	<div class="bridge" aria-hidden="true">
		{#each frame.clones as clone (clone.id)}
			<div
				class="bridge__clone"
				style:top="{clone.top}px"
				style:left="{clone.left}px"
				style:width="{clone.width}px"
				style:height="{clone.height}px"
				style:--accent={typologyAccent(clone.id)}
				style:--morph={clone.morph}
				style:--icon-size="{clone.iconSize}px"
			>
				<img
					class="bridge__icon"
					src={assetUrl(ICONS[clone.id])}
					width="89"
					height="89"
					alt=""
				/>
				<span class="bridge__label">{LABELS[clone.id]}</span>
			</div>
		{/each}
	</div>
{/if}

<style>
	.bridge {
		position: fixed;
		inset: 0;
		z-index: 40;
		pointer-events: none;
	}

	/*
	 * Absolute icon/label so stack → inline lerps continuously with --morph
	 * (flex-direction can't interpolate and caused the jump).
	 */
	.bridge__clone {
		--m: var(--morph);
		--pad-y: calc(0.5rem - 0.1rem * var(--m));
		--pad-x: calc(0.5rem - 0.1rem * var(--m));
		--gap: calc(0.5rem - 0.05rem * var(--m));
		--label-size: calc(1.05rem + 0.6rem * var(--m));

		position: fixed;
		box-sizing: border-box;
		border: 0;
		border-top: calc(5px - 1px * var(--m)) solid var(--accent);
		border-radius: calc(0.5rem - 0.15rem * var(--m));
		background: var(--color-white);
		box-shadow: var(--shadow-card);
		overflow: hidden;
		color: var(--color-charcoal);
	}

	.bridge__icon {
		position: absolute;
		display: block;
		width: var(--icon-size);
		height: var(--icon-size);
		border-radius: 0.3rem;
		object-fit: contain;
		/* Stacked: centered under top pad → inline: left pad, vertically centered. */
		top: calc((1 - var(--m)) * var(--pad-y) + var(--m) * ((100% - var(--icon-size)) / 2));
		left: calc((1 - var(--m)) * ((100% - var(--icon-size)) / 2) + var(--m) * var(--pad-x));
	}

	.bridge__label {
		position: absolute;
		font-size: var(--label-size);
		font-weight: var(--fw-bold);
		line-height: 1.15;
		white-space: nowrap;
		/* Stacked: below icon, centered → inline: right of icon, vertically centered. */
		top: calc(
			(1 - var(--m)) * (var(--pad-y) + var(--icon-size) + var(--gap)) + var(--m) *
				((100% - 1.15em) / 2)
		);
		left: calc((1 - var(--m)) * 50% + var(--m) * (var(--pad-x) + var(--icon-size) + var(--gap)));
		transform: translateX(calc(-50% * (1 - var(--m))));
	}
</style>
