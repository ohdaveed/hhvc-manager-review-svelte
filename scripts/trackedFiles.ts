/** Git's index mode for a symbolic link. */
const SYMLINK_MODE = '120000';

/**
 * Paths from `git ls-files -s -z` output, minus symbolic links.
 * Prettier exits 2 on explicitly named symlinks, so skill symlinks into
 * `.agents/skills/` must be skipped while their targets remain checked.
 */
export function trackedNonSymlinkPaths(lsFilesStageZ: string): string[] {
	return lsFilesStageZ
		.split('\0')
		.filter(Boolean)
		.flatMap((entry) => {
			const tab = entry.indexOf('\t');
			if (tab === -1) return [];
			const mode = entry.slice(0, entry.indexOf(' '));
			return mode === SYMLINK_MODE ? [] : [entry.slice(tab + 1)];
		});
}
