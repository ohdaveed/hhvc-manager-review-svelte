import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

// netlify.toml's build.ignore: exit 0 SKIPS a production build, 1 builds it.
const script = fileURLToPath(new URL('../scripts/netlify-ignore.sh', import.meta.url));

let repo: string;
const git = (...args: string[]) =>
	execFileSync('git', args, { cwd: repo, encoding: 'utf8' }).trim();

function commitTouching(...paths: string[]): string {
	for (const p of paths) {
		mkdirSync(dirname(join(repo, p)), { recursive: true });
		writeFileSync(join(repo, p), `${p} ${Math.random()}\n`);
	}
	git('add', '-A');
	git('commit', '-q', '-m', `touch ${paths.join(' ')}`);
	return git('rev-parse', 'HEAD');
}

function ignore(env: Record<string, string>, ...args: string[]) {
	return spawnSync('bash', [script, ...args], {
		cwd: repo,
		encoding: 'utf8',
		env: { PATH: process.env.PATH ?? '', HOME: repo, ...env }
	}).status;
}

beforeAll(() => {
	repo = mkdtempSync(join(tmpdir(), 'netlify-ignore-'));
	git('init', '-q');
	git('config', 'user.email', 'test@example.com');
	git('config', 'user.name', 'test');
	git('config', 'commit.gpgsign', 'false');
	// Keep a developer's global hooks out: the global dispatcher chains to
	// lefthook whenever a repo has a lefthook.yml, and one test commits one.
	mkdirSync(join(repo, '.no-hooks'));
	git('config', 'core.hooksPath', join(repo, '.no-hooks'));
	writeFileSync(join(repo, '.git', 'info', 'exclude'), '.no-hooks\n');
	commitTouching('src/app.ts', 'README.md');
});

afterAll(() => rmSync(repo, { recursive: true, force: true }));

describe('netlify-ignore.sh between two commits', () => {
	it.each([
		['tests/a.spec.ts'],
		['PLAN.md'],
		['src/lib/review/CLAUDE.md'],
		['.claude/settings.json', '.github/workflows/pr.yml'],
		['supabase/migrations/1_x.sql', 'scripts/verify.sh', 'docs/notes.md'],
		['corpus.lock', 'lefthook.yml', 'eslint.config.js']
	])('skips a change to only %s', (...paths) => {
		const from = git('rev-parse', 'HEAD');
		const to = commitTouching(...paths);
		expect(ignore({}, from, to)).toBe(0);
	});

	it.each([
		['src/lib/data/page.ts'],
		['static/images/x.png'],
		['package.json'],
		['bun.lock'],
		['vite.config.ts'],
		['netlify.toml'],
		['src/lib/standards/guide.md'],
		['a-new-top-level-file.txt'],
		['tests/a.spec.ts', 'src/app.ts']
	])('builds when %s changes', (...paths) => {
		const from = git('rev-parse', 'HEAD');
		const to = commitTouching(...paths);
		expect(ignore({}, from, to)).toBe(1);
	});
});

describe('netlify-ignore.sh as build.ignore', () => {
	let from: string;
	let to: string;

	beforeAll(() => {
		from = git('rev-parse', 'HEAD');
		to = commitTouching('PLAN.md');
	});

	it('skips a docs-only production deploy', () => {
		expect(ignore({ CONTEXT: 'production', CACHED_COMMIT_REF: from, COMMIT_REF: to })).toBe(0);
	});

	it.each(['deploy-preview', 'branch-deploy', ''])('always builds in context %j', (CONTEXT) => {
		expect(ignore({ CONTEXT, CACHED_COMMIT_REF: from, COMMIT_REF: to })).toBe(1);
	});

	it('builds without a cached commit', () => {
		expect(ignore({ CONTEXT: 'production', COMMIT_REF: to })).toBe(1);
	});

	it('builds a deliberate rebuild of the same commit', () => {
		expect(ignore({ CONTEXT: 'production', CACHED_COMMIT_REF: to, COMMIT_REF: to })).toBe(1);
	});

	it('builds when the cached commit is not in the clone', () => {
		const missing = '0123456789abcdef0123456789abcdef01234567';
		expect(ignore({ CONTEXT: 'production', CACHED_COMMIT_REF: missing, COMMIT_REF: to })).toBe(1);
	});
});
