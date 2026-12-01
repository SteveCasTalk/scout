// Bounds SYNTHETIC app logs the way Refresh does before saving a local run.
// No dashboard, database or device. Run: node checks/log-bounds.mjs
import assert from 'node:assert/strict';
import { boundInvestigationLogs, boundLogTail, INVESTIGATION_APP_LOGS_LIMIT, RUN_APP_LOGS_LIMIT } from '../lib/log-bounds.ts';

assert.equal(boundLogTail('short log'), 'short log');
assert.equal(boundLogTail(undefined), '');
assert.equal(boundLogTail('x'.repeat(RUN_APP_LOGS_LIMIT)), 'x'.repeat(RUN_APP_LOGS_LIMIT));

// The failing shape from local result.json: 20000 code points with ten emoji, 20010 UTF-16 units.
const log = 'HEAD ' + 'a'.repeat(19985) + '😂'.repeat(10);
assert.equal([...log].length, 20000);
assert.equal(log.length, 20010);
const bounded = boundLogTail(log);
assert.ok(bounded.length <= RUN_APP_LOGS_LIMIT, 'fits the run contract');
assert.ok(bounded.endsWith('😂'.repeat(10)), 'the tail is kept');
assert.ok(!bounded.includes('HEAD'));
const [marker, rest] = [bounded.slice(0, bounded.indexOf('\n')), bounded.slice(bounded.indexOf('\n') + 1)];
assert.match(marker, /^\[truncated \d+ chars\]$/);
assert.equal(Number(marker.split(' ')[1]), [...log].length - [...rest].length, 'the marker counts dropped characters');

for (const limit of [50, 51, 52, 53]) {
    const cut = boundLogTail('😄'.repeat(100), limit);
    assert.ok(cut.length <= limit);
    assert.ok(!/[\udc00-\udfff]/.test(cut.split('\n')[1][0]), 'never starts on half a surrogate pair');
}

const results = [{ id: 'a', investigation: { foreground: 'app', app_logs: '😁'.repeat(6000) } }, { id: 'b' }];
const out = boundInvestigationLogs(results);
assert.ok(out[0].investigation.app_logs.length <= INVESTIGATION_APP_LOGS_LIMIT);
assert.equal(out[0].investigation.foreground, 'app');
assert.deepEqual(out[1], { id: 'b' });
assert.equal(results[0].investigation.app_logs.length, 12000, 'input not mutated');
console.log('log bounds: ok');
