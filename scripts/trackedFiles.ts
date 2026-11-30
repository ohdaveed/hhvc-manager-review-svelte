/** Git's index mode for a symbolic link. */
const SYMLINK_MODE = '120000';

/**
 * Paths from `git ls-files -s -z` output, minus symbolic links.
 *
 * Each NUL-terminated entry is `<mode> <sha> <stage>\t<path>`. A tracked
 * symlink (mode 120000) has to be dropped before the list reaches prettier:
 * prettier refuses an explicitly named symlink with exit 2 ("Explicitly
 * specified pattern ... is a symbolic link"), which the ratchet reads as a
 * tooling failure. Skill directories shared between agent harnesses are
 * tracked as symlinks into `.agents/skills/`. Their targets are tracked files
 * in their own right, so dropping the link loses nothing.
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
