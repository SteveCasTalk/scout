// Bounds app log text to the run contract's limits, keeping the tail (the end of a log is what matters).
// Older local result.json files can hold logs a few units over the limit (the runner used to cut by
// code points; emoji count as two UTF-16 units here), so the client bounds them before saving.
export const RUN_APP_LOGS_LIMIT = 20000;
export const INVESTIGATION_APP_LOGS_LIMIT = 6000;

function tailWithin(text: string, budget: number): string {
    if (budget <= 0) return '';
    let start = Math.max(0, text.length - budget);
    // Never start on the low half of a surrogate pair.
    const code = text.charCodeAt(start);
    if (start > 0 && code >= 0xdc00 && code <= 0xdfff) start++;
    return text.slice(start);
}

export function boundLogTail(value: unknown, limit = RUN_APP_LOGS_LIMIT): string {
    const text = value == null ? '' : String(value);
    if (text.length <= limit) return text;
    let kept = text;
    for (let i = 0; i < 3; i++) kept = tailWithin(text, limit - `[truncated ${[...text].length - [...kept].length} chars]\n`.length);
    const marked = `[truncated ${[...text].length - [...kept].length} chars]\n` + kept;
    return marked.length <= limit ? marked : tailWithin(marked, limit);
}

export function boundInvestigationLogs<T>(results: T): T {
    if (!Array.isArray(results)) return results;
    return results.map(item => {
        const investigation = item && typeof item === 'object' ? (item as { investigation?: unknown }).investigation : undefined;
        if (!investigation || typeof investigation !== 'object' || !('app_logs' in investigation)) return item;
        return { ...item, investigation: { ...investigation, app_logs: boundLogTail((investigation as { app_logs: unknown }).app_logs, INVESTIGATION_APP_LOGS_LIMIT) } };
    }) as T;
}
