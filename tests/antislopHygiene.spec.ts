import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

function walk(dir: string): string[] {
	const out: string[] = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...walk(full));
		else out.push(full);
	}
	return out;
}

describe('antislop DESIGN.md dials and comment banner hygiene (R-09, R-31, R-37)', () => {
	it('declares dials, Lucide icon rationale, and R-37 Review tool override in DESIGN.md', () => {
		const doc = fs.readFileSync(path.resolve('DESIGN.md'), 'utf-8');
		expect(doc).toContain('Dial: ENERGY 1 / RHYTHM 1 / MOTION 1');
		expect(doc).toMatch(/Lucide/i);
		expect(doc).toMatch(/Review tool/);
	});

	it('has zero decorative === or --- banner separators in non-vendored src/ files', () => {
		const files = walk(path.resolve('src')).filter(
			(f) =>
				/\.(ts|svelte|css)$/.test(f) &&
				!f.includes(`${path.sep}components${path.sep}ui${path.sep}`) &&
				!f.includes(`${path.sep}lib${path.sep}data${path.sep}`) &&
				!/\.(test|spec)\.ts$/.test(f)
		);
		for (const file of files) {
			const content = fs.readFileSync(file, 'utf-8');
			expect(content, file).not.toMatch(/={5,}|-{10,}/);
		}
	});
});
