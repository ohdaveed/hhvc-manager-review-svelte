import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Asserts the two error-count ratchets run in a BLOCKING job: one that the
 * required `test & build` aggregator `needs`.
 *
 * The failure mode this guards is the one CLAUDE.md records for the ruleset:
 * a gate stops gating without anything failing. Three ways that happens here,
 * none of which breaks a test or a build —
 *
 * 1. the step is moved into a job the aggregator does not `need`, or one that
 *    carries `continue-on-error: true`, so the ratchet reports instead of
 *    blocking;
 * 2. the `package.json` script is renamed and the workflow still names the old
 *    one, so the step fails open or is dropped;
 * 3. the step is deleted outright.
 *
 * `check` spent months in exactly state (1): its documented baseline said 24,
 * the tree measured 27, and nothing noticed. This is a node-environment spec
 * (`.spec.ts` under `tests/`, per the vitest project split) because it reads
 * files off disk.
 */

const workflow = readFileSync('.github/workflows/pr.yml', 'utf-8');
const pkg = JSON.parse(readFileSync('package.json', 'utf-8')) as {
	scripts: Record<string, string>;
};

/**
 * A job's body: from its `<key>:` line to the next top-level job key. Sliced
 * rather than YAML-parsed so the assertion stays readable and adds no
 * dependency; the job names are matched against the ruleset's required
 * contexts, so they are stable by definition.
 */
function jobBody(key: string): string {
	const start = workflow.indexOf(`\n  ${key}:\n`);
	expect(start, `pr.yml no longer has a \`${key}:\` job`).toBeGreaterThan(-1);
	const rest = workflow.slice(start + 1);
	const next = rest.slice(1).search(/\n {2}[a-z][a-z0-9_-]*:\n/);
	return next === -1 ? rest : rest.slice(0, next + 1);
}

/**
 * `test & build` is an aggregator: the work runs in the jobs it `needs`, side
 * by side, and it fails unless every one of them succeeded. So a ratchet
 * blocks exactly when it runs in one of those jobs -- a step in any other job
 * is a report, whatever its job is called.
 */
const gate = jobBody('test');
const needed = (gate.match(/needs: \[([^\]]*)\]/)?.[1] ?? '')
	.split(',')
	.map((k) => k.trim())
	.filter(Boolean);

describe('error-count ratchets block the merge', () => {
	it('the `test` job is the one the ruleset requires, and it aggregates', () => {
		expect(gate).toContain('name: test & build');
		expect(needed.length, '`test & build` needs no jobs').toBeGreaterThan(0);
		// Runs even when a needed job failed, and fails on anything but success.
		expect(gate).toContain('if: always() && !cancelled()');
		expect(gate).toContain('join(needs.*.result');
		expect(gate).toContain('grep -vx success');
	});

	it.each([
		['lint:ratchet', 'scripts/eslint-ratchet.ts'],
		['check:ratchet', 'scripts/check-ratchet.ts']
	])('%s runs in a job `test & build` needs and is a real script', (script, implementation) => {
		const home = needed.find((key) => jobBody(key).includes(`bun run ${script}`));
		expect(home, `${script} is not run by any job \`test & build\` needs`).toBeDefined();
		// Softened, it would report rather than gate.
		expect(jobBody(home!)).not.toContain('continue-on-error');
		expect(pkg.scripts, `package.json has no ${script} script`).toHaveProperty(script);
		expect(pkg.scripts[script]).toContain(implementation);
	});
});
