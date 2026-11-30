import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { trackedNonSymlinkPaths } from '../scripts/trackedFiles';

const entry = (mode: string, path: string) =>
	`${mode} 0123456789abcdef0123456789abcdef01234567 0\t${path}\0`;

describe('trackedNonSymlinkPaths', () => {
	it('keeps regular and executable files', () => {
		const out = entry('100644', 'src/app.css') + entry('100755', 'scripts/verify.sh');
		expect(trackedNonSymlinkPaths(out)).toEqual(['src/app.css', 'scripts/verify.sh']);
	});

	it('drops symlinks, which prettier refuses with exit 2', () => {
		const out =
			entry('100644', '.agents/skills/sveltednd/SKILL.md') +
			entry('120000', '.claude/skills/sveltednd') +
			entry('120000', '.junie/skills/sveltednd');
		expect(trackedNonSymlinkPaths(out)).toEqual(['.agents/skills/sveltednd/SKILL.md']);
	});

	it('keeps paths with spaces and tabs intact (why the ratchet asks for -z)', () => {
		const out = entry('100644', 'docs/a file.md') + entry('100644', 'docs/tab\there.md');
		expect(trackedNonSymlinkPaths(out)).toEqual(['docs/a file.md', 'docs/tab\there.md']);
	});

	it('returns nothing for empty output', () => {
		expect(trackedNonSymlinkPaths('')).toEqual([]);
	});

	it("parses this repository's real index", () => {
		const real = spawnSync('git', ['ls-files', '-s', '-z'], { encoding: 'utf-8' });
		const paths = trackedNonSymlinkPaths(real.stdout);
		expect(paths).toContain('package.json');
		expect(paths.every((p) => !p.includes('\0') && !/^\d{6} /.test(p))).toBe(true);
	});
});
