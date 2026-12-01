'use client';
import { useEffect, useState } from 'react';
import { Columns2 } from 'lucide-react';
import type { Evidence } from '@/lib/contracts';
import { designOutcome, parseDesignComparisons, type DesignComparison, type DesignCriterion, type DesignOutcome } from '@/lib/design-comparison';
import { ExpandRow, ProportionBar, VerdictChip } from './studio-ui';

const VERDICT_LABEL = { match: 'Match', deviation: 'Deviation', not_comparable: 'Not comparable' } as const;
const VERDICT_TONE = { match: 'good', deviation: 'bad', not_comparable: 'warn' } as const;
const OVERALL_LABEL = { match: 'Matches design', deviation: 'Deviates from design', inconclusive: 'Inconclusive' } as const;
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
export const criterionName = (id: string) => { const words = id.replaceAll(/[_-]+/g, ' ').trim(); return words.charAt(0).toUpperCase() + words.slice(1); };

export type DesignComparisonsState = { file?: Evidence; items?: DesignComparison[]; error?: string };
// Loads the run's design-comparison.json once per evidence file. No file: { file: undefined }. Loading: no items and no error.
export function useDesignComparisons(files: Evidence[]): DesignComparisonsState {
    const file = files.find(f => f.name === 'design-comparison.json');
    const fileId = file?.id;
    const [loaded, setLoaded] = useState<{ fileId: string; items?: DesignComparison[]; error?: string } | null>(null);
    useEffect(() => {
        let active = true;
        if (fileId) fetch('/api/evidence/' + fileId)
            .then(r => { if (!r.ok) throw new Error('Could not load the design comparison.'); return r.json(); })
            .then(r => { if (active) setLoaded({ fileId, items: parseDesignComparisons(r) }); })
            .catch(e => { if (active) setLoaded({ fileId, error: (e as Error).message }); });
        return () => { active = false; };
    }, [fileId]);
    const current = loaded?.fileId === fileId ? loaded : null;
    return { file, items: current?.items, error: current?.error };
}

export type DesignFocus = { comparisonId: string; criterionId: string };

function ComparisonBlock({ item, focus, onCriterion, index }: { item: DesignComparison; focus: DesignFocus | null; onCriterion: (item: DesignComparison, criterion: DesignCriterion, open: boolean) => void; index: number }) {
    const where = [item.designFile, item.screen && `“${item.screen}”`, item.clicks.length > 0 && `after ${item.clicks.map(c => `“${c}”`).join(' → ')}`, item.recordedAt && `judged ${new Date(item.recordedAt).toLocaleString()}`].filter(Boolean).join(' · ');
    const count = (verdict?: DesignCriterion['verdict']) => item.criteria.filter(c => c.verdict === verdict).length;
    const matches = count('match'), deviations = count('deviation'), other = count('not_comparable'), pending = count(undefined);
    return <article className="sx-design-block" aria-label={`Design comparison ${index + 1}`}>
        <div className="sx-design-head">
            {item.overall ? <span className={`sx-overall sx-tone-${item.overall === 'match' ? 'good' : item.overall === 'deviation' ? 'bad' : 'warn'}`}>{OVERALL_LABEL[item.overall]}</span> : <span className="sx-overall sx-tone-neutral">Prepared · no verdicts yet</span>}
            {where && <small>{where}</small>}
        </div>
        {item.criteria.length > 0 && <div className="sx-design-tally">
            <div><span><b className="sx-text-good">{plural(matches, 'match')}</b> · <b className="sx-text-bad">{plural(deviations, 'deviation')}</b>{other > 0 && <> · {other} not comparable</>}{pending > 0 && <> · {pending} not judged</>}</span><span>{plural(item.criteria.length, 'criterion').replace('criterions', 'criteria')}</span></div>
            <ProportionBar parts={[{ key: 'match', value: matches, tone: 'good' }, { key: 'deviation', value: deviations, tone: 'bad' }, { key: 'other', value: other, tone: 'warn' }, { key: 'pending', value: pending, tone: 'neutral' }]}/>
        </div>}
        {item.summary && <p className="design-summary">{item.summary}</p>}
        <div className="sx-rows">{item.criteria.map((c, i) => {
            const open = focus?.comparisonId === item.id && focus.criterionId === c.id;
            return <ExpandRow key={c.id} open={open} onToggle={next => onCriterion(item, c, next)} className={`sx-rise design-verdict-${c.verdict || 'pending'}`} style={{ animationDelay: `${0.35 + i * 0.07}s` }} summary={<>
                <VerdictChip tone={c.verdict ? VERDICT_TONE[c.verdict] : 'neutral'}>{c.verdict ? VERDICT_LABEL[c.verdict] : 'Not judged'}</VerdictChip>
                <span className="sx-xrow-text"><b>{criterionName(c.id)}</b><span>{c.question}</span></span>
            </>}>
                <p className="sx-explain">{c.explanation || 'No explanation was recorded for this criterion.'}</p>
                {c.question && <small>Question: {c.question}</small>}
            </ExpandRow>;
        })}</div>
    </article>;
}

// The host model's design comparison verdicts. Renders nothing when the run has no design-comparison.json.
export function DesignComparisonCard({ state, focus, onCriterion }: { state: DesignComparisonsState; focus: DesignFocus | null; onCriterion: (item: DesignComparison, criterion: DesignCriterion, open: boolean) => void }) {
    if (!state.file) return null;
    const items = state.items?.slice().reverse();
    return <section className="sx-card sx-design-card sx-rise" aria-label="Design comparison">
        <header className="sx-design-card-head">
            <img src="/mascot/clipboard.png" alt="" aria-hidden="true" className="sx-mascot sx-bob"/>
            <div><b>Design comparison</b><span>{items ? items.length > 1 ? `${items.length} comparisons · newest first` : items.length === 1 ? 'Independent visual assessment' : 'No comparisons' : 'Independent visual assessment'}</span></div>
        </header>
        {state.error && <p role="alert" className="sx-design-note">{state.error}</p>}
        {!state.error && !items && <p className="sx-design-note">Loading design comparison…</p>}
        {items?.length === 0 && <p className="sx-design-note">The file holds no comparisons.</p>}
        {items?.map((item, index) => <ComparisonBlock key={item.id} item={item} index={index} focus={focus} onCriterion={onCriterion}/>)}
        <p className="sx-design-foot">Independent assessment by the MCP host model. User content (names, counts, dates, thumbnails) is not judged. It never changes the run status. Shows the comparisons uploaded with this run; a comparison recorded later reaches the dashboard through sync_run_result.</p>
    </section>;
}

// Run-level design results for list badges, keyed by run ID. Each run's design-comparison.json is fetched once per
// evidence file ID and shared by every list on the page; runs without the file, or with nothing recorded, get no entry.
const outcomeCache = new Map<string, Promise<DesignOutcome | null>>();
function loadOutcome(fileId: string) {
    let pending = outcomeCache.get(fileId);
    if (!pending) {
        pending = fetch('/api/evidence/' + fileId).then(r => r.ok ? r.json() : null)
            .then(r => r ? designOutcome(parseDesignComparisons(r)) : null).catch(() => null);
        outcomeCache.set(fileId, pending);
    }
    return pending;
}
export function useDesignOutcomes(evidence: Evidence[]): Record<string, DesignOutcome> {
    const files = evidence.filter(f => f.name === 'design-comparison.json');
    const key = files.map(f => `${f.run_id}:${f.id}`).sort().join(',');
    const [outcomes, setOutcomes] = useState<{ key: string; byRun: Record<string, DesignOutcome> }>({ key: '', byRun: {} });
    useEffect(() => {
        let active = true;
        const pairs = key ? key.split(',').map(pair => pair.split(':') as [string, string]) : [];
        void Promise.all(pairs.map(async ([runId, fileId]) => [runId, await loadOutcome(fileId)] as const)).then(results => {
            if (!active) return;
            const byRun: Record<string, DesignOutcome> = {};
            for (const [runId, outcome] of results) if (outcome) byRun[runId] = outcome;
            setOutcomes({ key, byRun });
        });
        return () => { active = false; };
    }, [key]);
    return outcomes.key === key ? outcomes.byRun : {};
}

const BADGE_LABEL = { match: 'Design: match', deviation: 'Design: deviation', inconclusive: 'Design: inconclusive' } as const;
// A second badge beside the run status. It reports the host model's design comparison and never replaces the status.
export function DesignBadge({ outcome, pulse = false }: { outcome?: DesignOutcome; pulse?: boolean }) {
    if (!outcome) return null;
    const detail = outcome.overall === 'deviation'
        ? `${outcome.deviations} of ${outcome.screens} compared screen${outcome.screens === 1 ? '' : 's'} deviate${outcome.deviations === 1 ? 's' : ''} from the design`
        : outcome.overall === 'match' ? `All ${outcome.screens} compared screen${outcome.screens === 1 ? '' : 's'} match the design` : 'The design comparison could not settle every screen';
    return <span className={`design-overall design-badge design-overall-${outcome.overall}${pulse && outcome.overall === 'deviation' ? ' sx-pulse' : ''}`} title={`${detail}. Independent assessment by the MCP host model; the run status is unchanged.`}><Columns2 size={12} aria-hidden="true"/>{BADGE_LABEL[outcome.overall]}</span>;
}
