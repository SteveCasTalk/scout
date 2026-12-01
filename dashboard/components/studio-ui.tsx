'use client';
// Small presentational pieces shared by the run page and the case list: status chips, disclosure rows,
// proportion bars and a count-up that respects prefers-reduced-motion.
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, ChevronRight, Circle, CircleSlash, Clock3, XCircle } from 'lucide-react';

export const statusSlug = (value: string) => value.toLowerCase().replaceAll(' ', '-');

// Order used for proportion bars and suite summaries: what needs attention first.
export const STATUS_ORDER = ['Failed', 'Execution error', 'Blocked', 'Inconclusive', 'Passed', 'Not run'] as const;

// When a run actually happened. A runner import's local run ID starts with its start time (YYYYMMDD-HHMMSS, the
// runner machine's local time); `created` is when the dashboard stored it, which is the sync time for imports
// (a Refresh stamps many runs with the same minute). Falls back to `created` for manual runs.
export function runStartedAt(run: { created: string; external_run_id?: string | null }): number {
    const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})(\d{2})/.exec(run.external_run_id || '');
    if (m) {
        const at = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime();
        if (Number.isFinite(at)) return at;
    }
    return Date.parse(run.created) || 0;
}

export function StatusChip({ value, className }: { value: string; className?: string }) {
    const Icon = value === 'Passed' ? CheckCircle2 : value === 'Failed' ? XCircle : value === 'Not run' ? Circle
        : value === 'Blocked' ? CircleSlash : value === 'Execution error' ? AlertTriangle : Clock3;
    return <span className={`status status-${statusSlug(value)}${className ? ` ${className}` : ''}`}><Icon size={13} aria-hidden="true"/>{value}</span>;
}

// A coloured chip for checkpoint, starting-condition and design-criterion verdicts.
export function VerdictChip({ tone, children }: { tone: 'good' | 'bad' | 'warn' | 'neutral'; children: ReactNode }) {
    return <span className={`sx-verdict-chip sx-tone-${tone}`}>{children}</span>;
}

export function Chevron({ open }: { open: boolean }) {
    return <ChevronRight size={16} aria-hidden="true" className={open ? 'sx-chev sx-chev-open' : 'sx-chev'}/>;
}

// One line that expands to its details. The body stays mounted while closed (hidden) so forms inside keep their state.
export function ExpandRow({ summary, children, defaultOpen = false, open: controlled, onToggle, className, label, style }: {
    summary: ReactNode;
    children: ReactNode;
    defaultOpen?: boolean;
    open?: boolean;
    onToggle?: (open: boolean) => void;
    className?: string;
    label?: string;
    style?: CSSProperties;
}) {
    const [own, setOwn] = useState(defaultOpen);
    const open = controlled ?? own;
    const id = useId();
    return <div className={`sx-xrow${open ? ' is-open' : ''}${className ? ` ${className}` : ''}`} style={style}>
        <button type="button" className="sx-xrow-toggle" aria-expanded={open} aria-controls={id} aria-label={label}
            onClick={() => { setOwn(!open); onToggle?.(!open); }}>
            {summary}<Chevron open={open}/>
        </button>
        <div id={id} className="sx-xrow-body" hidden={!open}>{children}</div>
    </div>;
}

// A thin bar of proportional segments. Purely visual: the same numbers are always written out next to it.
export function ProportionBar({ parts, className }: { parts: { key: string; value: number; tone: string }[]; className?: string }) {
    const shown = parts.filter(part => part.value > 0);
    return <span className={`sx-bar${className ? ` ${className}` : ''}`} aria-hidden="true">
        {shown.map((part, index) => <span key={part.key} className={`sx-bar-part sx-fill-${part.tone}`}
            style={{ flexGrow: part.value, animationDelay: `${0.35 + index * 0.12}s` }}/>)}
    </span>;
}

export function prefersReducedMotion() {
    return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// 0 → 1 over `ms` once after mount (ease-out), or straight to 1 under reduced motion. Multiply targets by it.
export function useCountUp(ms = 800) {
    const [t, setT] = useState(0);
    useEffect(() => {
        let frame = 0;
        const start = performance.now();
        const tick = (now: number) => {
            const next = prefersReducedMotion() ? 1 : Math.min(1, (now - start) / ms);
            setT(next);
            if (next < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [ms]);
    const eased = 1 - Math.pow(1 - t, 3);
    return (n: number) => t >= 1 ? n : Math.round(n * eased);
}
