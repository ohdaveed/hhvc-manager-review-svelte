import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const root = fileURLToPath(new URL('..', import.meta.url));
const hook = (name: string) => fileURLToPath(new URL(`../.claude/hooks/${name}`, import.meta.url));

function run(name: string, input: unknown) {
	const r = spawnSync('bash', [hook(name)], {
		input: JSON.stringify(input),
		encoding: 'utf8',
		env: { ...process.env, CLAUDE_PROJECT_DIR: root }
	});
	return { status: r.status, stdout: r.stdout, stderr: r.stderr };
}

const bash = (command: string) => ({ tool_name: 'Bash', tool_input: { command } });
const edit = (file_path: string) => ({ tool_name: 'Edit', tool_input: { file_path } });

describe('guard-prod-commands.sh', () => {
	const asks = [
		'supabase db push',
		'bunx supabase db push --include-all',
		'supabase link --project-ref kiynekyzqxneepjipqhg',
		'supabase migration repair --status applied 20261123100000',
		'supabase db reset --linked',
		'netlify deploy --build --prod',
		'netlify api unlockDeploy --data \'{"deploy_id":"x"}\'',
		"netlify api restoreSiteDeploy --data '{}'",
		'bun run corpus:import',
		'doppler run --only-secrets SUPABASE_DB_URL -- bun run corpus:import',
		'cd /repo && bun scripts/corpus-import.ts'
	];
	const passes = [
		'supabase start',
		'supabase db reset',
		'supabase migration up',
		'supabase status',
		'netlify deploy --build',
		'netlify api getSite',
		'bun run corpus:lock',
		'bun run corpus:check',
		'git log --oneline'
	];

	it.each(asks)('asks before %s', (command) => {
		const r = run('guard-prod-commands.sh', bash(command));
		expect(r.status).toBe(0);
		expect(JSON.parse(r.stdout).hookSpecificOutput.permissionDecision).toBe('ask');
	});

	it.each(passes)('stays silent on %s', (command) => {
		const r = run('guard-prod-commands.sh', bash(command));
		expect(r.status).toBe(0);
		expect(r.stdout).toBe('');
	});
});

describe('corpus-check.sh', () => {
	it('ignores files outside src/lib/data', () => {
		const r = run('corpus-check.sh', edit(`${root}src/lib/review/fieldCopy.ts`));
		expect(r).toMatchObject({ status: 0, stdout: '', stderr: '' });
	});

	it('passes a data edit when corpus.lock matches the tree', () => {
		const r = run('corpus-check.sh', edit(`${root}src/lib/data/index.ts`));
		expect(r).toMatchObject({ status: 0, stderr: '' });
	});
});

describe('migration-audit.sh', () => {
	it('reminds that a merge applies an edited migration to production', () => {
		const r = run('migration-audit.sh', edit(`${root}supabase/migrations/20990101000000_x.sql`));
		expect(r.status).toBe(0);
		expect(JSON.parse(r.stdout).hookSpecificOutput.additionalContext).toMatch(/PRODUCTION/);
	});

	it('ignores edits to other files', () => {
		const r = run('migration-audit.sh', edit(`${root}supabase/seed.sql`));
		expect(r).toMatchObject({ status: 0, stdout: '' });
	});

	it.each(['supabase db reset --linked', 'supabase migration up --db-url x', 'supabase start'])(
		'does not audit after %s',
		(command) => {
			const r = run('migration-audit.sh', bash(command));
			expect(r).toMatchObject({ status: 0, stdout: '', stderr: '' });
		}
	);
});
