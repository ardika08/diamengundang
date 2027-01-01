"""Cheap deployment contract checks; no installs, network or services."""
import configparser
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[2]

class DeploymentTests(unittest.TestCase):
    def text(self, path):
        self.assertTrue((ROOT / path).is_file(), f"Missing deployment artifact: {path}")
        return (ROOT / path).read_text()

    def test_frontend_build_contract(self):
        for app, variable in [('web', 'VITE_API_URL'), ('admin', 'VITE_ADMIN_API_URL')]:
            docker = self.text(f'{app}/Dockerfile')
            self.assertIn(f'ARG {variable}', docker)
            self.assertIn('npm ci', docker)
            self.assertIn('npm run build', docker)
            self.assertIn('HEALTHCHECK', docker)
            ignore = self.text(f'{app}/.dockerignore')
            for pattern in ['.env', '.env.*', 'node_modules', 'dist']:
                self.assertIn(pattern, ignore.splitlines())
        nginx = self.text('deploy/static.conf')
        self.assertIn('try_files $uri $uri/ /index.html', nginx)
        self.assertIn('location /assets/', nginx)
        self.assertIn('try_files $uri =404', nginx)

    def test_api_runtime_contract(self):
        docker = self.text('api/Dockerfile')
        for token in ['php:8.3-fpm', 'pdo_mysql', 'pcntl', 'gd', '--no-dev', '--no-scripts', 'HEALTHCHECK']:
            self.assertIn(token, docker)
        conf = configparser.ConfigParser(interpolation=None)
        conf.read_string(self.text('deploy/api/supervisord.conf'))
        worker = conf['program:queue']
        for flag in ['--tries=1', '--max-time=3600', '--timeout=60']:
            self.assertIn(flag, worker['command'])
        self.assertEqual(worker['numprocs'], '1')
        self.assertEqual(worker['autorestart'], 'true')
        self.assertGreater(int(worker['stopwaitsecs']), 60)
        # Worker bisa start sebelum migrasi selesai; Supervisor default
        # (startretries=3) menyerah permanen -> job WhatsApp tidak diproses.
        self.assertGreaterEqual(int(worker['startretries']), 10)
        self.assertGreaterEqual(int(worker['startsecs']), 10)
        entry = self.text('deploy/api/entrypoint.sh')
        self.assertNotIn('migrate', entry)
        self.assertNotIn('key:generate', entry)
        self.assertIn('storage/app/public', entry)
        self.assertIn('config:cache', entry)
        subprocess.run(['sh', '-n', str(ROOT / 'deploy/api/entrypoint.sh')], check=True)
        nginx = self.text('deploy/api/nginx.conf')
        self.assertIn('location = /index.php', nginx)
        self.assertIn('location ~ \\.php', nginx)
        self.assertIn('return 404', nginx)
        self.assertIn('client_max_body_size 8m', nginx)

    def test_pr_manual_ci_and_persistence(self):
        workflow = self.text('.github/workflows/deployment-checks.yml')
        triggers = workflow.split('on:\n', 1)[1].split('permissions:', 1)[0]
        self.assertEqual(triggers, '  pull_request:\n    branches: [main]\n  workflow_dispatch:\n')
        self.assertNotIn('push:', workflow)
        self.assertNotIn('pull_request_target:', workflow)
        self.assertEqual(workflow.count('runs-on: ubuntu-latest'), 2)
        self.assertIn('contents: read', workflow)
        for forbidden in ['docker push', 'login-action', 'packages: write', 'self-hosted', 'secrets.', 'deploy:', 'publish:']:
            self.assertNotIn(forbidden, workflow)
        self.assertIn('--network none', workflow)
        self.assertIn('vendor/bin/phpunit', workflow)
        self.assertIn('npm run lint', workflow)
        compose = self.text('deploy/compose.yaml')
        self.assertIn('uploads:/var/www/html/storage/app/public', compose)
        self.assertIn('stop_grace_period: 90s', compose)
        self.assertNotIn('ports:', compose)
        self.assertNotIn('mysql:', compose)

if __name__ == '__main__':
    unittest.main(verbosity=2)
