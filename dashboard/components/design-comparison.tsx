'use client';
import { useEffect, useState } from 'react';
import type { Evidence } from '@/lib/contracts';
import { parseDesignComparisons, type DesignComparison } from '@/lib/design-comparison';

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
