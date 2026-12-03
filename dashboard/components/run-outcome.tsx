'use client';
import { useId, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, CircleSlash, XCircle } from 'lucide-react';
import { Chevron } from './studio-ui';
import { checkpointResults } from './checkpoints';
import { startingConditionResults } from './starting-conditions';
import type { Evidence, Run } from '@/lib/contracts';

// The one-paragraph reason a run has its status. Also used as the summary line on the run page.
export function outcomeExplanation(run: Run) {
    if (run.status === 'Blocked') return 'Scout stopped before the first test action because a required starting condition was missing or could not be verified. Review the checks below, prepare the device, then run again.';
    const checks = checkpointResults(run);
    if (checks.length) return run.status === 'Execution error' ? 'Execution stopped. Checkpoint evidence collected before the error is shown below.' : `${checks.filter(item => item.required && item.verdict === 'satisfied').length} of ${checks.filter(item => item.required).length} required checks met. Each check and its evidence is listed below; review any that were not met.`;
    const notes = run.notes.toLowerCase();
    if (run.source === 'Manual') return 'This outcome was recorded manually. The notes below explain the assessment.';
    if (run.status === 'Passed') return 'Scout verified the configured assertion. This result covers that assertion, not every behavior in the app.';
    if (run.status === 'Failed') return 'The configured check did not match the observed result. Review the expectation and evidence before treating this as an app bug.';
    if (run.status === 'Execution error') return 'The runner could not complete the test. This is an execution problem; the app behavior has not been established by this result.';
    if (/cycle|repeating|no observable screen change/.test(notes)) return 'Scout stopped because navigation repeated without making progress toward the expected result. The intended outcome remains unverified.';
    if (/maximum.*actions|step limit/.test(notes)) return 'Scout reached its action limit before verifying the expected result.';
    if (/no exact visible-text assertion/.test(notes)) return 'Navigation finished, but no exact text assertion was configured, so Scout could not assign a verified pass or fail.';
    return 'Scout did not collect enough evidence to verify a pass or fail. The recorded reason below explains where it stopped.';
}

const SOURCE_NOTE: Record<Run['source'], string> = { 'Manual': 'manual report', 'Scout import': 'Scout runner', 'Jev import': 'Scout runner', 'Prompt run': 'prompt run', 'Driver session': 'driver session, steps chosen by the agent' };

// Driver sessions record how often the agent got the UI tree and how many images it asked to see.
const treeNote = (info: Run['device_info']) => info?.tree_reads !== undefined ? `UI tree read ${info.tree_reads} times, ${info.images_viewed || 0} images viewed through Scout` : '';

// showReason: false when the page already shows outcomeExplanation(run) above (the run page summary card).
export function RunOutcome({ run, files, onEvidence, showReason = true }: { run: Run; files: Evidence[]; onEvidence: (file: Evidence) => void; showReason?: boolean }) {
    const [open, setOpen] = useState(true);
    const bodyId = useId();
    const trace = run.trace || [];
    const check = [...trace].reverse().find(step => step.verification)?.verification;
    const startChecks = startingConditionResults(trace);
    const checks = checkpointResults(run);
    const blockedExpectations = startChecks.filter(item => item.status !== 'met').map(item => `${item.kind.replaceAll('_', ' ')}: ${item.expected}`).join('\n');
    const lastAction = [...trace].reverse().find(step => !['VERIFY_RESULT', 'DONE'].includes(step.operation));
    const screenshotStep = [...trace].reverse().find(step => step.screenshot && files.some(file => file.name === step.screenshot));
    const screenshot = screenshotStep && files.find(file => file.name === screenshotStep.screenshot);
    const slug = run.status.toLowerCase().replaceAll(' ', '-');
    const Icon = run.status === 'Passed' ? CheckCircle2 : run.status === 'Failed' ? XCircle : run.status === 'Blocked' ? CircleSlash : run.status === 'Execution error' ? AlertTriangle : AlertCircle;
    const subline = [checks.length ? `${checks.filter(item => item.verdict === 'satisfied').length} of ${checks.length} checks met` : 'No checks recorded', SOURCE_NOTE[run.source], treeNote(run.device_info)].filter(Boolean).join(' · ');
    return <section className={`run-outcome sx-card sx-verdict-card outcome-${slug}`} aria-label="Result explanation">
        <button type="button" className="sx-verdict-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(!open)}>
            <span className={`sx-verdict-icon status-${slug}`}><Icon size={17} aria-hidden="true"/></span>
            <span className="sx-verdict-title"><b>Run verdict: {run.status}</b><span>{subline}</span></span>
            <Chevron open={open}/>
        </button>
        <div id={bodyId} className="sx-verdict-body" hidden={!open}>
            {showReason && <div className="outcome-heading"><h2>Why this run is {run.status.toLowerCase()}</h2><p>{outcomeExplanation(run)}</p></div>}
            <div className="sx-compare">
                <div className="outcome-comparison"><b>Expected</b><p>{run.status === 'Blocked' ? blockedExpectations || run.snapshot.preconditions || 'Required starting conditions were not met.' : check?.expected_text || run.snapshot.assertion_text || run.snapshot.expected || 'No expectation was saved.'}</p></div>
                <div className="outcome-comparison"><b>Observed</b><p>{run.status === 'Blocked' ? startChecks.filter(item => item.status !== 'met').map(item => `${item.kind.replaceAll('_',' ')}: ${item.actual} — ${item.reason}`).join('\n') || run.notes : check?.observed_text || 'No final screen text was saved.'}</p></div>
            </div>
            <details className="outcome-more"><summary>Recorded reason &amp; verification</summary>
                <div className="outcome-reason"><b>{run.source === 'Manual' ? 'Recorded reason' : 'Scout’s recorded reason'}</b><p>{run.notes || 'No reason was saved for this run.'}</p></div>
                <div className="outcome-facts">
                    <div><b>Verification</b><p>{check ? `${check.status.replaceAll('_', ' ')} · ${check.method.replaceAll('_', ' ')}` : 'No verification result was saved.'}</p></div>
                    <div><b>Last recorded action</b><p>{lastAction ? `Step ${lastAction.step + 1} · ${lastAction.operation.replaceAll('_', ' ')}${lastAction.label ? ` · ${lastAction.label}` : ''}` : 'No action trace was saved.'}</p></div>
                </div>
                {screenshot && <button type="button" className="outcome-evidence-link" onClick={() => onEvidence(screenshot)}>View last captured screen · Step {screenshotStep!.step + 1}</button>}
            </details>
        </div>
    </section>;
}
