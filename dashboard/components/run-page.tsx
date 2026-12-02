'use client';
// The saved-run page: a summary card, "What was checked" beside a sticky evidence viewer, and the remaining run
// panels (canvas, details, network, logs, device, notes) as collapsible pill tabs underneath.
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronDown, Download, FileText, Film, Image as ImageIcon, Play, Search, Smartphone, Upload } from 'lucide-react';
import type { CheckpointResult, CheckpointReview, Evidence, ReviewNote, Run } from '@/lib/contracts';
import type { DesignComparison, DesignCriterion, DesignOutcome } from '@/lib/design-comparison';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { CheckpointReport, checkpointResults } from './checkpoints';
import { StartingConditionsReport, startingConditionResults } from './starting-conditions';
import { ExecutionEvidence } from './execution-evidence';
import { DesignBadge, DesignComparisonCard, criterionName, useDesignComparisons, type DesignFocus } from './design-comparison';
import { RunOutcome, outcomeExplanation } from './run-outcome';
import { RunLogs, DeviceInfo, NotesPanel } from './run-diagnostics';
import { RunRecordings } from './run-recordings';
import { SandboxEvidence } from './sandbox';
import { FlowCanvas } from './flow-canvas';
import { StatusChip, prefersReducedMotion, runStartedAt } from './studio-ui';
import { Mascot } from './mascot';

const date = (s: string) => new Date(s).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const bytes = (n: number) => n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
const ACCEPT = 'image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime,audio/mpeg,audio/wav,audio/x-wav,text/plain,application/json';
const isImport = (run: Run) => ['Scout import', 'Jev import'].includes(run.source);
const SOURCE_EYEBROW = (run: Run) => run.source === 'Prompt run' ? 'Prompt run' : run.source === 'Driver session' ? 'Driver session' : isImport(run) ? 'Scout runner import' : 'Manually recorded';
const SOURCE_DETAIL = (run: Run) => run.source === 'Prompt run' ? 'Prompt-driven MCP run' : run.source === 'Driver session' ? (checkpointResults(run).length ? 'Driver session: the agent chose the steps, Scout judged the checks' : 'Driver session: exploration, no verdict') : isImport(run) ? 'Scout mobile runner import' : 'Manual report';
const TABS = [['canvas', 'Canvas'], ['details', 'Run details'], ['network', 'Network'], ['logs', 'Logs'], ['device', 'Device info'], ['notes', 'Notes']] as const;
type Tab = typeof TABS[number][0];
type ViewerMode = 'file' | 'app' | 'design' | 'both';

export type RunPageProps = {
    run: Run;
    files: Evidence[];
    projectName: string;
    designOutcome?: DesignOutcome;
    backLabel: string;
    onBack: () => void;
    canRunAgain: boolean;
    running: boolean;
    runDisabled: boolean;
    onRunAgain: () => void;
    onCompare: () => void;
    onBug: () => void;
    onExport: () => void;
    uploading: boolean;
    onUpload: (file?: File) => void;
    selectedFile: Evidence | null;
    onSelectFile: (file: Evidence | null) => void;
    reviews: CheckpointReview[];
    onReview: (item: CheckpointResult, decision: 'accept' | 'dispute', explanation: string) => Promise<void>;
    notes: ReviewNote[];
    onCreateNote: (type: 'case' | 'run', id: string, body: string) => Promise<void>;
    onUpdateNote: (note: ReviewNote, body: string) => Promise<void>;
    onDeleteNote: (note: ReviewNote) => Promise<void>;
};

function fileIcon(file: Evidence) {
    return file.mime.startsWith('video/') ? <Film size={16} aria-hidden="true"/> : file.mime.startsWith('image/') ? <ImageIcon size={16} aria-hidden="true"/> : <FileText size={16} aria-hidden="true"/>;
}

export function RunPage(props: RunPageProps) {
    const { run, files } = props;
    const fileInput = useRef<HTMLInputElement>(null);
    const viewerRef = useRef<HTMLElement>(null);
    const design = useDesignComparisons(files);
    const comparisons = design.items?.slice().reverse() || [];
    const [mode, setMode] = useState<ViewerMode | null>(null);
    const [focus, setFocus] = useState<DesignFocus | null>(null);
    const [tab, setTab] = useState<Tab | ''>('');
    const byName = (name: string) => name ? files.find(file => file.name === name) : undefined;
    const openedWithFile = useRef(!!props.selectedFile);
    // A newly opened run starts at its summary, unless it was opened on a specific file (which scrolls itself).
    useEffect(() => { if (!openedWithFile.current) window.scrollTo({ top: 0 }); }, []);

    const focusedComparison = focus ? comparisons.find(item => item.id === focus.comparisonId) : undefined;
    const focusedCriterion = focusedComparison?.criteria.find(c => c.id === focus?.criterionId);
    const comparison = focusedComparison || comparisons.find(item => byName(item.screenshot) || byName(item.designImage));
    const appShot = comparison && byName(comparison.screenshot);
    const designShot = comparison && byName(comparison.designImage);
    const hasComparisonView = !!(appShot || designShot);
    const viewMode: ViewerMode = mode && (mode === 'file' || hasComparisonView) ? mode : props.selectedFile || !hasComparisonView ? 'file' : 'both';

    // Nothing chosen yet: show the last captured screen, else the first image or recording.
    const lastShot = [...(run.trace || [])].reverse().map(step => byName(step.screenshot || '')).find(Boolean);
    const fallback = lastShot || files.find(f => f.mime.startsWith('image/')) || files.find(f => f.mime.startsWith('video/')) || null;
    const shown = props.selectedFile || fallback;

    const reveal = () => requestAnimationFrame(() => viewerRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'nearest' }));
    function select(file: Evidence | null, scroll = false) {
        props.onSelectFile(file);
        setMode('file');
        if (scroll) reveal();
    }
    function onCriterion(item: DesignComparison, criterion: DesignCriterion, open: boolean) {
        setFocus(open ? { comparisonId: item.id, criterionId: criterion.id } : null);
        if (open && criterion.verdict === 'deviation') { setMode('both'); reveal(); }
    }

    const primaryIsRun = props.canRunAgain;
    const subtitle = [props.projectName, SOURCE_EYEBROW(run), `Run ${run.id.slice(0, 8).toUpperCase()}`].join(' · ');

    return <div className="sx-run">
        <nav className="sx-crumbs" aria-label="Breadcrumb">
            <button type="button" className="back sx-back" onClick={props.onBack}><ArrowLeft size={14} aria-hidden="true"/>{props.backLabel}</button>
            {run.snapshot.suite && <><span aria-hidden="true">/</span><span>{run.snapshot.suite}</span></>}
            <span aria-hidden="true">/</span><span className="sx-crumb-current">{run.snapshot.title}</span>
        </nav>

        <section className="sx-card sx-summary sx-rise" aria-label="Run summary">
            <div className="sx-summary-main">
                <div className="sx-eyebrow">{subtitle}</div>
                <h1 className="sx-title">{run.snapshot.title}</h1>
                <div className="sx-chips">
                    <StatusChip value={run.status} className="sx-pop sx-status-lg"/>
                    <span className="sx-pop sx-pop-late"><DesignBadge outcome={props.designOutcome} pulse/></span>
                </div>
                <p className="sx-reason">{outcomeExplanation(run)}</p>
                {run.snapshot.goal && <p className="sx-goal studio-run-goal">{run.snapshot.goal}</p>}
                {run.snapshot.matrix && <p className="matrix-run-label">Scenario: {run.snapshot.matrix.variant_label} · Matrix v{run.snapshot.matrix.matrix_revision}</p>}
                <div className="sx-meta">
                    <span><Smartphone size={14} aria-hidden="true"/>{run.snapshot.platform} · {run.device}</span>
                    <span>Build {run.build}</span>
                    <span>{date(new Date(runStartedAt(run)).toISOString())}</span>
                </div>
            </div>
            <div className="sx-actions">
                {primaryIsRun
                    ? <button type="button" className="sx-btn sx-btn-primary" onClick={props.onRunAgain} disabled={props.runDisabled}><Play size={14} aria-hidden="true"/>{props.running ? 'Running…' : 'Run again'}</button>
                    : <button type="button" className="sx-btn sx-btn-primary" onClick={props.onCompare}>Compare runs</button>}
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button type="button" className="sx-btn sx-btn-ghost">More<ChevronDown size={14} aria-hidden="true" className="sx-chev-down"/></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="sx-menu">
                        {primaryIsRun && <DropdownMenuItem onSelect={props.onCompare}>Compare runs</DropdownMenuItem>}
                        {run.status !== 'Passed' && <DropdownMenuItem onSelect={props.onBug}>Draft bug report</DropdownMenuItem>}
                        <DropdownMenuItem onSelect={props.onExport}><Download size={14} aria-hidden="true"/>Export run</DropdownMenuItem>
                        <DropdownMenuItem disabled={props.uploading} onSelect={() => fileInput.current?.click()}><Upload size={14} aria-hidden="true"/>{props.uploading ? 'Uploading…' : 'Attach evidence'}</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                <input ref={fileInput} type="file" hidden accept={ACCEPT} aria-label="Attach evidence file" onChange={e => { props.onUpload(e.target.files?.[0]); e.target.value = ''; }}/>
            </div>
        </section>

        <div className="sx-columns">
            <div className="sx-col-main">
                <h2 className="sx-section-label sx-rise">What was checked</h2>
                <RunOutcome run={run} files={files} showReason={false} onEvidence={file => select(file, true)}/>
                <StartingConditionsReport defined={run.snapshot.starting_conditions} results={startingConditionResults(run.trace)}/>
                <CheckpointReport definitions={run.snapshot.checkpoints} results={checkpointResults(run)} run={run} files={files} onEvidence={file => select(file, true)} reviews={props.reviews} onReview={props.onReview}/>
                <ExecutionEvidence definition={run.snapshot.execution} files={files}/>
                <DesignComparisonCard state={design} focus={focus} onCriterion={onCriterion}/>
            </div>

            <section ref={viewerRef} id="run-evidence-viewer" className="sx-card sx-viewer sx-rise" aria-label="Evidence">
                <div className="sx-viewer-head">
                    <b>Evidence</b>
                    {hasComparisonView && <div className="sx-seg" role="group" aria-label="Evidence view">
                        {([['file', 'File'], ['app', 'App'], ['design', 'Design'], ['both', 'Side by side']] as const).map(([id, label]) =>
                            <button type="button" key={id} aria-pressed={viewMode === id} onClick={() => setMode(id)}>{label}</button>)}
                    </div>}
                </div>

                {viewMode === 'file' && <div className="sx-fade sx-stage" key={`file-${shown?.id || 'none'}`}>
                    {shown ? shown.mime.startsWith('image/')
                        ? <figure className="sx-figure"><img src={`/api/evidence/${shown.id}`} alt={shown.name}/><figcaption>{shown.name} · {bytes(shown.size)}{!props.selectedFile ? ' · latest capture' : ''}</figcaption></figure>
                        : shown.mime.startsWith('video/')
                            ? <RunRecordings files={[shown]}/>
                            : <div className="file-preview sx-file-preview"><FileText size={44} aria-hidden="true"/><h2>{shown.name}</h2><a href={`/api/evidence/${shown.id}`} download>Download file <Download size={14} aria-hidden="true"/></a></div>
                        : <div className="sx-empty">
                            <Mascot pose="clipboard" className="sx-mascot"/>
                            <h2>The evidence belongs here</h2>
                            <p>Attach a device recording, screenshot, or log.<br/>PNG, JPEG, WebP, MP4, WebM, MOV, MP3, WAV, TXT, JSON · Up to 25 MB</p>
                            <button type="button" className="sx-btn sx-btn-ghost" onClick={() => fileInput.current?.click()} disabled={props.uploading}><Upload size={14} aria-hidden="true"/>{props.uploading ? 'Uploading…' : 'Attach evidence'}</button>
                        </div>}
                </div>}
                {viewMode === 'app' && <div className="sx-fade sx-stage" key="app"><Shot file={appShot} label="App" name={comparison?.screenshot} onOpen={file => select(file)}/></div>}
                {viewMode === 'design' && <div className="sx-fade sx-stage" key="design"><Shot file={designShot} label="Design" name={comparison?.designImage} extra={comparison?.screen} onOpen={file => select(file)}/></div>}
                {viewMode === 'both' && <div className="sx-fade sx-stage sx-both" key="both">
                    <Shot file={appShot} label="App" name={comparison?.screenshot} onOpen={file => select(file)}/>
                    <Shot file={designShot} label="Design" name={comparison?.designImage} onOpen={file => select(file)}/>
                </div>}
                {focusedCriterion?.verdict === 'deviation' && <div className="sx-hint sx-open" role="status">
                    <Search size={15} aria-hidden="true"/><span>Looking at <b>{criterionName(focusedCriterion.id)}</b>{focusedCriterion.question ? `: ${focusedCriterion.question}` : ''}</span>
                </div>}

                {files.length > 0 && <div className="sx-strip" role="group" aria-label="Evidence files">
                    {files.map(f => <button type="button" key={f.id} aria-pressed={viewMode === 'file' && shown?.id === f.id} className="sx-thumb" title={`${f.name} · ${bytes(f.size)}`} onClick={() => select(f)}>
                        {f.mime.startsWith('image/') ? <img src={`/api/evidence/${f.id}`} alt="" loading="lazy"/> : <span className="sx-thumb-icon">{fileIcon(f)}</span>}
                        <span className="sx-thumb-name">{f.name}</span>
                    </button>)}
                </div>}
            </section>
        </div>

        <section className="sx-card sx-more sx-rise" aria-label="More about this run">
            <div className="sx-more-head">
                <b>More about this run</b>
                <div className="sx-pills" role="group" aria-label="Run panels">
                    {TABS.map(([id, label]) => <button type="button" key={id} aria-pressed={tab === id} aria-expanded={tab === id} aria-controls="run-more-panel" onClick={() => setTab(tab === id ? '' : id)}>{label}</button>)}
                </div>
            </div>
            {tab && <div id="run-more-panel" className="sx-more-body sx-open">
                {tab === 'canvas' && <FlowCanvas run={run} files={files}/>}
                {tab === 'details' && <RunDetails run={run} files={files} onScreenshot={file => select(file, true)} sourceDetail={SOURCE_DETAIL(run)}/>}
                {tab === 'network' && <SandboxEvidence scenario={run.snapshot.sandbox} files={files}/>}
                {tab === 'logs' && <RunLogs run={run} files={files} onEvidence={file => select(file, true)}/>}
                {tab === 'device' && <DeviceInfo run={run}/>}
                {tab === 'notes' && <NotesPanel targetType="run" targetId={run.id} notes={props.notes} onCreate={props.onCreateNote} onUpdate={props.onUpdateNote} onDelete={props.onDeleteNote}/>}
            </div>}
        </section>
    </div>;
}

function Shot({ file, label, name, extra, onOpen }: { file?: Evidence; label: string; name?: string; extra?: string; onOpen: (file: Evidence) => void }) {
    const caption = [label, name || file?.name, extra].filter(Boolean).join(' · ');
    return <figure className="sx-figure">
        {file
            ? <button type="button" className="sx-shot" onClick={() => onOpen(file)} title={`Open ${file.name} as a file`}><img src={`/api/evidence/${file.id}`} alt={`${label} screen: ${file.name}`}/></button>
            : <p className="sx-shot-missing">Not attached to this run.</p>}
        <figcaption>{caption}</figcaption>
    </figure>;
}

function RunDetails({ run, files, onScreenshot, sourceDetail }: { run: Run; files: Evidence[]; onScreenshot: (file: Evidence) => void; sourceDetail: string }) {
    const [view, setView] = useState<'result' | 'test'>('result');
    return <section className="panel run-side sx-details">
        <div className="sx-seg" role="group" aria-label="Run details view">
            <button type="button" aria-pressed={view === 'result'} onClick={() => setView('result')}>Result</button>
            <button type="button" aria-pressed={view === 'test'} onClick={() => setView('test')}>Test snapshot</button>
        </div>
        {view === 'result' ? <>
            <div className="detail-label">RUN DETAILS</div>
            <dl>
                <dt>Recorded</dt><dd>{date(run.created)}</dd>
                <dt>Test revision</dt><dd>v{run.snapshot.revision}</dd>
                <dt>Source</dt><dd>{sourceDetail}</dd>
                <dt>Evidence</dt><dd>{files.length} files</dd>
            </dl>
            {run.trace?.length > 0 && <>
                <div className="detail-label">ACTION TIMELINE</div>
                <div className="action-timeline">{run.trace.map(step => <div key={step.step} className="timeline-entry">
                    <button type="button" className="timeline-step" onClick={() => { const match = files.find(f => f.name === step.screenshot); if (match) onScreenshot(match); }}>
                        <span className="timeline-index">{step.step}</span>
                        <span><b>{step.operation}</b>{step.label && <> · {step.label}</>}<small>{step.elapsed_ms == null ? '' : `${(step.elapsed_ms / 1000).toFixed(1)}s`}{step.screenshot && files.some(f => f.name === step.screenshot) ? ' · screenshot' : ''}</small></span>
                    </button>
                    {step.jev && <JevAuditView audit={step.jev}/>}
                </div>)}</div>
            </>}
        </> : <>
            <div className="detail-label">GOAL</div>
            <p className="preserve">{run.snapshot.goal}</p>
            <div className="detail-label">PRECONDITIONS</div>
            <p className="preserve">{run.snapshot.preconditions || 'None specified'}</p>
            <div className="detail-label">TEST STEPS</div>
            <ol className="steps">{run.snapshot.steps.split('\n').filter(Boolean).map((s, i) => <li key={i}>{s}</li>)}</ol>
            <p className="snapshot-note">Saved with this run. Later test edits do not change this snapshot. These are intended steps, not a captured execution trace.</p>
        </>}
    </section>;
}

function JevAuditView({ audit }: { audit: NonNullable<Run['trace'][number]['jev']> }) {
    const percent = (value: number) => `${(value * 100).toFixed(1)}%`;
    const operation = audit.response.answers.operation;
    const label = (value: unknown) => {
        if (typeof value === 'string') return value;
        if (value && typeof value === 'object' && 'element' in value) return String(value.element);
        return JSON.stringify(value);
    };
    return <details className="jev-audit">
        <summary>Jev decision · {operation ? percent(operation.confidence) : '—'} confidence · {audit.latency_ms} ms</summary>
        <div className="jev-audit-body">
            <div className="jev-audit-meta">Model {audit.response.model || audit.request.model} · {Object.keys(audit.request.questions).length} questions</div>
            {Object.entries(audit.request.questions).map(([name, question]) => {
                const answer = audit.response.answers[name];
                const options = Object.entries(question.criteria).sort(([left], [right]) => (answer?.probabilities[right] ?? 0) - (answer?.probabilities[left] ?? 0));
                return <section className="jev-question" key={name}>
                    <div className="jev-question-heading"><b>{name.replaceAll('_', ' ')}</b><span>{answer ? `Selected ${answer.choice} · ${percent(answer.confidence)} confidence` : 'No answer'}</span></div>
                    <div className="jev-options">{options.map(([key, value]) => <div className={answer?.choice === key ? 'jev-option selected' : 'jev-option'} key={key}>
                        <span><b>{key}</b> {label(value)}</span>
                        <strong>{answer?.probabilities[key] == null ? '—' : percent(answer.probabilities[key])}</strong>
                    </div>)}</div>
                </section>;
            })}
            <details className="jev-json">
                <summary>Decision summary JSON · full audit is in jev-output.json evidence</summary>
                <pre>{JSON.stringify(audit, null, 2)}</pre>
            </details>
        </div>
    </details>;
}
