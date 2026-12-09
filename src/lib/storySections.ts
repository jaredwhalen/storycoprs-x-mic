import { activeStageByFocusLine } from '#lib/cornerOverlap.ts';
import {
	SURVEY_CHART_BEAT_SLUGS,
	SURVEY_CHART_STAGE_ID,
	surveyChartBeatIndex,
	surveyChartBeatWeights
} from '#lib/surveyChartBeats.ts';

/** DOM stages in document order (excludes folded beats that share a stage). */
export function listStageElements(root: ParentNode = document): HTMLElement[] {
	return [...root.querySelectorAll<HTMLElement>('main .stage')].filter(
		(el) => el.id && el.offsetHeight > 0
	);
}

/**
 * Expand a DOM stage into narrative section id(s).
 * The multistep survey chart is one sticky stage → three sections.
 */
export function sectionIdsForStage(stageId: string): string[] {
	if (stageId === SURVEY_CHART_STAGE_ID) return [...SURVEY_CHART_BEAT_SLUGS];
	return [stageId];
}

/** All narrative section ids in story order (17 when the chart stage is present). */
export function listLogicalSectionIds(root: ParentNode = document): string[] {
	return listStageElements(root).flatMap((el) => sectionIdsForStage(el.id));
}

export function isSurveyChartStage(stageId: string): boolean {
	return stageId === SURVEY_CHART_STAGE_ID;
}

/** Segment flex weights for a stage (beat-weighted for the survey chart). */
export function sectionWeightsForStage(el: HTMLElement): { id: string; weight: number }[] {
	const h = Math.max(1, el.offsetHeight);
	if (el.id === SURVEY_CHART_STAGE_ID) {
		const weights = surveyChartBeatWeights();
		return SURVEY_CHART_BEAT_SLUGS.map((id, i) => ({
			id,
			weight: Math.max(1, h * (weights[i] ?? 0))
		}));
	}
	return [{ id: el.id, weight: h }];
}

export type ActiveLogicalSection = {
	/** Narrative section id (beat slug when inside the survey chart). */
	id: string;
	/** Host `.stage` id. */
	stageId: string;
	index: number;
	total: number;
	/** Stage `data-progress`, if any. */
	progress: string | null;
	beatIndex: number | null;
};

/**
 * Active narrative section using the same focus-line as SectionDebug,
 * expanded so the survey chart reports the current beat among 17 sections.
 */
export function activeLogicalSection(vh: number): ActiveLogicalSection | null {
	if (typeof document === 'undefined' || vh <= 0) return null;

	const stage = activeStageByFocusLine(vh);
	if (!stage?.id) return null;

	const ids = listLogicalSectionIds();
	const total = ids.length;
	const stageProgress = stage.dataset.progress ?? null;
	const p = parseFloat(stageProgress ?? '');

	let id = stage.id;
	let beatIndex: number | null = null;

	if (stage.id === SURVEY_CHART_STAGE_ID && Number.isFinite(p)) {
		beatIndex = surveyChartBeatIndex(p);
		id = SURVEY_CHART_BEAT_SLUGS[beatIndex] ?? stage.id;
	}

	const index = Math.max(0, ids.indexOf(id)) + 1;

	return {
		id,
		stageId: stage.id,
		index: index || ids.indexOf(stage.id) + 1,
		total,
		progress: stageProgress,
		beatIndex
	};
}
