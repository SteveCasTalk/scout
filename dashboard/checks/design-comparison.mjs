// Parses SYNTHETIC design-comparison.json payloads shaped like Scout's record_design_comparison output.
// No dashboard, database or device. Run: node checks/design-comparison.mjs
import assert from 'node:assert/strict';
import { parseDesignComparisons } from '../lib/design-comparison.ts';

const recorded = {
    comparison_id: 'a1b2c3', status: 'recorded', prepared_at: '2026-12-01T09:00:00+07:00', recorded_at: '2026-12-01T09:02:00+07:00',
    screenshot: '004.png', design: { design: 'Exclusive.dc.html', image: 'design-01.png', source: 'prototype', screen: 'V4 Video detail locked', clicks: ['Unlock'] },
    criteria: [{ id: 'copy', question: 'Same button copy?' }, { id: 'layout', question: 'Same order?' }, { id: 'style', question: 'Same colours?' }],
    verdicts: [{ id: 'copy', verdict: 'deviation', explanation: 'Button reads "View Now" in the app and "Unlock" in the design.' },
        { id: 'layout', verdict: 'match', explanation: 'Same order.' }, { id: 'style', verdict: 'sideways', explanation: 'bad verdict' }],
    overall: 'deviation', summary: 'One copy deviation.', reviewer: 'MCP host model (independent visual assessment; the run verdict is unchanged)',
};
const prepared = { comparison_id: 'd4e5f6', status: 'prepared', screenshot: '../secret.png', design: { image: 'x.png' }, criteria: [{ id: 'copy', question: 'q' }], overall: 'match' };

const [first, second, ...rest] = parseDesignComparisons({ schema_version: 1, comparisons: [recorded, prepared, { status: 'recorded' }, 'junk'] });
assert.equal(rest.length, 0, 'entries without an ID or status are dropped');
assert.equal(first.overall, 'deviation');
assert.equal(first.screen, 'V4 Video detail locked');
assert.deepEqual(first.clicks, ['Unlock']);
assert.deepEqual(first.criteria.map(c => [c.id, c.verdict]), [['copy', 'deviation'], ['layout', 'match'], ['style', undefined]]);
assert.match(first.criteria[0].explanation, /View Now/);
assert.equal(second.overall, undefined, 'a prepared comparison has no overall verdict even if one is present');
assert.equal(second.screenshot, '', 'only NNN.png screenshot names are linked');
assert.equal(second.designImage, '', 'only design-NN images are linked');
assert.throws(() => parseDesignComparisons({ comparisons: [] }), /unknown format/);
assert.throws(() => parseDesignComparisons(null), /unknown format/);
console.log('design-comparison parsing: ok');
