"""Saving ended runs to the dashboard. Synthetic results and a fake dashboard; no device is used."""
import json
import tempfile
import unittest
from pathlib import Path
from unittest import mock

from scout_mobile import dashboard_client, driver, mcp_server

WORKSPACE = '11111111-1111-4111-8111-111111111111'
CASE = '22222222-2222-4222-8222-222222222222'


class FakeDashboard:
    url = 'http://localhost:5173'

    def __init__(self, workspaces=('Example App',)):
        self.workspaces = [{'id': WORKSPACE if i == 0 else f'w{i}', 'name': name} for i, name in enumerate(workspaces)]
        self.cases, self.runs, self.files = [], {}, []

    def library(self, **params):
        return {'items': self.workspaces}

    def request(self, path, packet=None, *, headers=None, **_):
        if path == '/api/cases' and packet is None:
            return self.cases
        if path == '/api/cases':
            assert headers == {'X-Scout-Contract': '2'}
            # The dashboard fills in defaults the runner leaves out.
            self.cases.append({**packet, 'id': CASE, 'revision': 1, 'comparison_key': '',
                               'starting_conditions': {**packet['starting_conditions'], 'visible_text': [], 'signed_out': False}})
            return self.cases[-1]
        if path == '/api/runs':
            duplicate = packet['externalRunId'] in self.runs
            self.runs.setdefault(packet['externalRunId'], packet)
            return {'id': 'run-' + packet['externalRunId'], 'duplicate': duplicate}
        return [{'name': name} for name in self.files]

    def upload(self, run_id, path):
        self.files.append(path.name)


class SyncLocalRunTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        patcher = mock.patch.object(dashboard_client, 'ROOT', self.root)
        patcher.start()
        self.addCleanup(patcher.stop)

    def write(self, run_id='run1', **changes):
        folder = self.root / 'runner-output' / run_id
        folder.mkdir(parents=True)
        result = {'case_id': 'driver-d1', 'revision': 1, 'project': 'Example App', 'platform': 'Android', 'package': 'com.example', 'status': 'Passed',
                  'case_title': 'Edit caption', 'suite': 'Driver sessions', 'goal': 'Explore', 'starting_conditions': {}, 'checkpoints': [],
                  'notes': 'ok', 'steps': [{'step': 0, 'operation': 'OBSERVE', 'elapsed_ms': 1}], **changes}
        (folder / 'result.json').write_text(json.dumps(result))
        return folder

    def test_driver_session_is_saved_once_with_evidence(self):
        self.write()
        client = FakeDashboard()
        first = dashboard_client.sync_local_run(client, 'run1')
        self.assertEqual(first['dashboard_run_id'], 'run-run1')
        self.assertIn('result.json', first['uploaded_evidence'])
        self.assertEqual(client.runs['run1']['source'], 'Driver session')
        second = dashboard_client.sync_local_run(client, 'run1')
        self.assertEqual(second['uploaded_evidence'], [])
        self.assertEqual((len(client.cases), len(client.runs)), (1, 1))

    def test_exported_case_run_is_saved_too(self):
        self.write(case_id='local-path', suite='CA-1')
        client = FakeDashboard()
        dashboard_client.sync_local_run(client, 'run1')
        self.assertEqual(client.runs['run1']['source'], 'Scout import')

    def test_different_checks_make_a_different_case(self):
        self.write('run1')
        self.write('run2', checkpoints=[{'id': 'a', 'expected': 'Saved', 'method': 'text_present', 'scope': 'during_run', 'required': True}])
        client = FakeDashboard()
        dashboard_client.sync_local_run(client, 'run1')
        dashboard_client.sync_local_run(client, 'run2')
        self.assertEqual(len(client.cases), 2)

    def test_saved_case_must_match_revision(self):
        self.write(case_id=CASE, revision=1)
        client = FakeDashboard()
        client.cases.append({'id': CASE, 'workspace_id': WORKSPACE, 'revision': 2})
        with self.assertRaisesRegex(ValueError, 'revised'):
            dashboard_client.sync_local_run(client, 'run1')
        self.assertEqual(client.runs, {})

    def test_ambiguous_workspace_is_not_guessed(self):
        self.write(project='Other')
        with self.assertRaisesRegex(ValueError, 'Choose a workspace'):
            dashboard_client.sync_local_run(FakeDashboard(('One', 'Two')), 'run1')

    def test_failure_is_reported_not_raised(self):
        with mock.patch.object(mcp_server, '_library_dashboard', side_effect=ValueError('Local dashboard unavailable.')):
            self.assertIn('Local dashboard unavailable', mcp_server._sync_finished('run1')['sync_error'])

    def test_imports_never_write_to_the_dashboard(self):
        self.assertFalse(mcp_server.AUTO_SYNC)
        self.assertIsNone(driver.on_session_end)


class SessionEndTest(unittest.TestCase):
    def test_ending_a_session_reports_where_it_was_saved(self):
        session = mock.MagicMock(run_id='run1')
        session.close.return_value = {'run_id': 'run1', 'status': 'Passed'}
        with mock.patch.dict(driver._SESSIONS, {'s': session}), mock.patch.object(driver, 'on_session_end', return_value={'dashboard_run_id': 'x'}) as hook:
            reply = driver.end('s')
        hook.assert_called_once_with('run1')
        self.assertEqual(reply['data']['dashboard'], {'dashboard_run_id': 'x'})
        self.assertEqual(reply['data']['status'], 'Passed')


if __name__ == '__main__':
    unittest.main()
