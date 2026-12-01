// Reads design-comparison.json, the host model's visual verdicts written by Scout's record_design_comparison.
// The file is uploaded evidence, so it is validated field by field and anything malformed is dropped.
// These verdicts are an independent assessment: they never change the run status.

export type DesignVerdict = 'match' | 'deviation' | 'not_comparable';
export type DesignOverall = 'match' | 'deviation' | 'inconclusive';
export type DesignCriterion = { id: string; question: string; verdict?: DesignVerdict; explanation?: string };
export type DesignComparison = {
    id: string;
    status: 'prepared' | 'recorded';
    preparedAt: string;
    recordedAt: string;
    screenshot: string;
    designImage: string;
    designFile: string;
    screen: string;
    clicks: string[];
    overall?: DesignOverall;
    summary: string;
    reviewer: string;
    criteria: DesignCriterion[];
};

const VERDICTS = new Set<DesignVerdict>(['match', 'deviation', 'not_comparable']);
const OVERALL = new Set<DesignOverall>(['match', 'deviation', 'inconclusive']);
const text = (value: unknown, max = 2000) => typeof value === 'string' ? value.slice(0, max) : '';
const record = (value: unknown): Record<string, unknown> => value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : {};

export function parseDesignComparisons(input: unknown): DesignComparison[] {
    const root = record(input);
    if (root.schema_version !== 1 || !Array.isArray(root.comparisons)) throw new Error('design-comparison.json has an unknown format.');
    return root.comparisons.slice(0, 99).flatMap(raw => {
        const item = record(raw), design = record(item.design);
        const id = text(item.comparison_id, 40);
        if (!id || (item.status !== 'prepared' && item.status !== 'recorded')) return [];
        const verdicts = new Map((Array.isArray(item.verdicts) ? item.verdicts : []).map(record)
            .filter(v => VERDICTS.has(v.verdict as DesignVerdict)).map(v => [text(v.id, 40), v]));
        const criteria = (Array.isArray(item.criteria) ? item.criteria : []).slice(0, 12).map(record).filter(c => text(c.id, 40)).map(c => {
            const verdict = verdicts.get(text(c.id, 40));
            return { id: text(c.id, 40), question: text(c.question, 300), ...(verdict ? { verdict: verdict.verdict as DesignVerdict, explanation: text(verdict.explanation, 1000) } : {}) };
        });
        return [{
            id, status: item.status, preparedAt: text(item.prepared_at, 40), recordedAt: text(item.recorded_at, 40),
            screenshot: /^\d{3}\.png$/.test(text(item.screenshot)) ? text(item.screenshot) : '',
            designImage: /^design-\d{2}\.(png|jpe?g)$/.test(text(design.image)) ? text(design.image) : '',
            designFile: text(design.design, 200), screen: text(design.screen, 120),
            clicks: (Array.isArray(design.clicks) ? design.clicks : []).filter(c => typeof c === 'string').slice(0, 10).map(c => c.slice(0, 80)),
            overall: item.status === 'recorded' && OVERALL.has(item.overall as DesignOverall) ? item.overall as DesignOverall : undefined,
            summary: text(item.summary), reviewer: text(item.reviewer, 200), criteria,
        }];
    });
}

export type DesignOutcome = { overall: DesignOverall; deviations: number; screens: number };

// One run-level design result for badges in lists. For each screen (same screenshot, design and clicks) the latest
// definite verdict (match or deviation) counts; a later "inconclusive" on the same images adds nothing, so it only
// counts when the screen has no definite verdict. Any deviating screen makes the run "deviation", all matching makes
// it "match", anything else "inconclusive". Nothing recorded: null (no badge). This never changes the run status.
export function designOutcome(items: DesignComparison[]): DesignOutcome | null {
    const latest = new Map<string, DesignComparison>();
    for (const item of items) {
        if (item.status !== 'recorded' || !item.overall) continue;
        const key = `${item.screenshot}|${item.designFile}|${item.screen}|${item.clicks.join('>')}`;
        const seen = latest.get(key);
        const definite = (c: DesignComparison) => c.overall !== 'inconclusive';
        if (!seen || (definite(item) && !definite(seen)) || (definite(item) === definite(seen) && item.recordedAt >= seen.recordedAt)) latest.set(key, item);
    }
    const judged = [...latest.values()];
    if (judged.length === 0) return null;
    const deviations = judged.filter(item => item.overall === 'deviation').length;
    const overall: DesignOverall = deviations > 0 ? 'deviation' : judged.every(item => item.overall === 'match') ? 'match' : 'inconclusive';
    return { overall, deviations, screens: judged.length };
}
