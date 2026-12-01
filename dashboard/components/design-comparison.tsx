'use client';
import { useEffect, useState } from 'react';
import type { Evidence } from '@/lib/contracts';
import { designOutcome, parseDesignComparisons, type DesignComparison, type DesignOutcome } from '@/lib/design-comparison';

const VERDICT_LABEL = { match: 'Match', deviation: 'Deviation', not_comparable: 'Not comparable' } as const;
const OVERALL_LABEL = { match: 'Matches design', deviation: 'Deviates from design', inconclusive: 'Inconclusive' } as const;

function Shot({ file, label, onEvidence }: { file?: Evidence; label: string; onEvidence?: (file: Evidence) => void }) {
    return <figure className="design-shot"><figcaption>{label}</figcaption>{file
        ? <button type="button" onClick={() => onEvidence?.(file)} title={`Preview ${file.name}`}><img src={`/api/evidence/${file.id}`} alt={`${label}: ${file.name}`}/></button>
        : <p>Not attached to this run.</p>}</figure>;
}

function ComparisonCard({ item, files, onEvidence }: { item: DesignComparison; files: Evidence[]; onEvidence?: (file: Evidence) => void }) {
    const byName = (name: string) => name ? files.find(f => f.name === name) : undefined;
    const where = [item.designFile, item.screen && `screen “${item.screen}”`, item.clicks.length > 0 && `after ${item.clicks.map(c => `“${c}”`).join(' → ')}`].filter(Boolean).join(' · ');
    return <article className="design-comparison-item">
        <div className="design-comparison-head">
            {item.overall ? <span className={`design-overall design-overall-${item.overall}`}>{OVERALL_LABEL[item.overall]}</span> : <span className="design-overall">Prepared · no verdicts yet</span>}
            <small>{where}{item.recordedAt ? ` · ${new Date(item.recordedAt).toLocaleString()}` : ''}</small>
        </div>
        <div className="design-shots">
            <Shot file={byName(item.screenshot)} label={`App · ${item.screenshot || 'screenshot'}`} onEvidence={onEvidence}/>
            <Shot file={byName(item.designImage)} label={`Design · ${item.designImage || 'image'}`} onEvidence={onEvidence}/>
        </div>
        {item.summary && <p className="design-summary">{item.summary}</p>}
        {item.criteria.map(c => <div key={c.id} className={`checkpoint-verdict design-verdict-${c.verdict || 'pending'}`}>
            <div><b>{c.id}</b><span>{c.verdict ? VERDICT_LABEL[c.verdict] : 'Not judged'}</span></div>
            <p className="checkpoint-reason">{c.question}</p>
            {c.explanation && <p>{c.explanation}</p>}
        </div>)}
    </article>;
}

// Shows the host model's design comparison verdicts. Renders nothing when the run has no design-comparison.json.
export function DesignComparisonReport({ files, onEvidence }: { files: Evidence[]; onEvidence?: (file: Evidence) => void }) {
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
    if (!file) return null;
    const current = loaded?.fileId === fileId ? loaded : null;
    return <section className="checkpoint-report design-comparison" aria-label="Design comparison">
        <header><h3>Design comparison</h3><span>Independent visual assessment by the MCP host model · does not change the run status</span></header>
        {current?.error && <p role="alert">{current.error}</p>}
        {!current && <p className="checkpoint-legacy">Loading design comparison…</p>}
        {current?.items?.length === 0 && <p className="checkpoint-legacy">The file holds no comparisons.</p>}
        {current?.items?.slice().reverse().map(item => <ComparisonCard key={item.id} item={item} files={files} onEvidence={onEvidence}/>)}
        <p className="checkpoint-legacy">User content (names, counts, dates, thumbnails) is not judged. Shows the comparisons uploaded with this run; a comparison recorded later reaches the dashboard through sync_run_result.</p>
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
export function DesignBadge({ outcome }: { outcome?: DesignOutcome }) {
    if (!outcome) return null;
    const detail = outcome.overall === 'deviation'
        ? `${outcome.deviations} of ${outcome.screens} compared screen${outcome.screens === 1 ? '' : 's'} deviate${outcome.deviations === 1 ? 's' : ''} from the design`
        : outcome.overall === 'match' ? `All ${outcome.screens} compared screen${outcome.screens === 1 ? '' : 's'} match the design` : 'The design comparison could not settle every screen';
    return <span className={`design-overall design-badge design-overall-${outcome.overall}`} title={`${detail}. Independent assessment by the MCP host model; the run status is unchanged.`}>{BADGE_LABEL[outcome.overall]}</span>;
}
