/** Shared Methods → Quantitative Survey header bridge progress (0→1). */
export const surveyBridge = $state({
	p: 0
});

/**
 * Section ids that keep the Quantitative Survey header pinned.
 * Only stages that exist in the DOM — beats 10/11 fold into positive-difference.
 */
export const SURVEY_HEADER_SLUGS = ['experiment-setup', 'positive-difference'] as const;

/**
 * Mobile floating header fade window — keep in sync with ExperimentSetup body reveal
 * (`--reveal-body-at` / `--reveal-span`).
 */
export const SURVEY_HEADER_BODY_AT = 0.38;
export const SURVEY_HEADER_BODY_SPAN = 0.16;
