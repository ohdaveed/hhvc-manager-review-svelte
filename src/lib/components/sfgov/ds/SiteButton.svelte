<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { ButtonVariant, DemoState } from './types';

	/**
	 * Public SF.gov button (40px height, 4px radius, 4 variants; WCAG 1.4.11 two-stop focus ring and 4.1.2 `label` on `iconOnly`).
	 * Disabled styling uses exempt SFDS muted tones and must never mask operable controls.
	 */
	interface Base {
		variant?: ButtonVariant;
		disabled?: boolean;
		onDark?: boolean;
		type?: 'button' | 'submit' | 'reset';
		/** Specimen only — see DemoState. Never set this in application code. */
		demoState?: DemoState;
		class?: string;
		onclick?: (event: MouseEvent) => void;
		children: Snippet;
	}

	type Props = Base & ({ iconOnly: true; label: string } | { iconOnly?: false; label?: string });

	let {
		variant = 'primary',
		disabled = false,
		onDark = false,
		iconOnly = false,
		type = 'button',
		label,
		demoState,
		class: className = '',
		onclick,
		children
	}: Props = $props();
</script>

<button
	{type}
	{disabled}
	{onclick}
	aria-label={iconOnly ? label : undefined}
	data-variant={variant}
	data-demo-state={demoState}
	data-on-dark={onDark ? 'true' : undefined}
	class={[
		'ds-btn inline-flex flex-none items-center justify-center gap-2 rounded-[4px] border text-sm leading-5 font-medium whitespace-nowrap',
		className,
		{ 'icon-only': iconOnly }
	]}
>
	{@render children()}
</button>

<style>
	/* Height, padding and the colour ramps are here rather than in utilities:
	   40px is a token (--site-control-height), and the four variants each need a
	   rest and a hover skin that Tailwind would spell as sixteen arbitrary
	   values. */
	.ds-btn {
		height: var(--site-control-height, 40px);
		padding: 0 16px;
		font-family: var(--site-font-body);
		cursor: pointer;
	}

	.ds-btn.icon-only {
		width: var(--site-control-height, 40px);
		padding: 0;
	}

	.ds-btn[data-variant='primary'] {
		background: var(--color-site-action, #1b519e);
		border-color: var(--color-site-action, #1b519e);
		color: #fcfcfc;
	}
	.ds-btn[data-variant='primary']:hover:not(:disabled),
	.ds-btn[data-variant='primary'][data-demo-state]:not(:disabled) {
		background: var(--color-site-action-hover, #001d4e);
		border-color: var(--color-site-action-hover, #001d4e);
	}

	.ds-btn[data-variant='secondary'] {
		background: var(--color-site-action-soft, #dfebfd);
		border-color: var(--color-site-action-soft, #dfebfd);
		color: var(--color-site-action-dark, #043578);
	}
	.ds-btn[data-variant='secondary']:hover:not(:disabled),
	.ds-btn[data-variant='secondary'][data-demo-state]:not(:disabled) {
		background: var(--color-site-action-soft-strong, #afccf7);
		border-color: var(--color-site-action-soft-strong, #afccf7);
		color: #000925;
	}

	.ds-btn[data-variant='tertiary'] {
		background: transparent;
		border-color: var(--color-site-action, #1b519e);
		color: var(--color-site-action, #1b519e);
	}
	.ds-btn[data-variant='tertiary']:hover:not(:disabled),
	.ds-btn[data-variant='tertiary'][data-demo-state]:not(:disabled) {
		background: var(--color-site-action-soft, #dfebfd);
		border-color: var(--color-site-action-dark, #043578);
		color: var(--color-site-action-dark, #043578);
	}

	.ds-btn[data-variant='ghost'] {
		background: transparent;
		border-color: transparent;
		color: var(--color-site-action, #1b519e);
	}
	.ds-btn[data-variant='ghost']:hover:not(:disabled),
	.ds-btn[data-variant='ghost'][data-demo-state]:not(:disabled) {
		background: var(--color-site-action-soft, #dfebfd);
		color: var(--color-site-action-dark, #043578);
	}

	/* Overrides src/app.css global unlayered outline so SF.gov buttons show the site's two-stop focus ring. */
	.ds-btn:focus-visible,
	.ds-btn[data-demo-state='focus'] {
		outline: none;
		box-shadow: var(--site-focus-ring, 0 0 0 4px #fcfcfc, 0 0 0 7px #386ebf);
	}

	/* White first stop on dark grounds: the focus blue is only 1.53:1 against a
	   #1B519E button fill, so the white is what carries 1.4.11. */
	.ds-btn[data-on-dark]:focus-visible,
	.ds-btn[data-on-dark][data-demo-state='focus'] {
		box-shadow: var(--site-focus-ring-dark, 0 0 0 4px #ffffff, 0 0 0 7px #386ebf);
	}

	.ds-btn:disabled {
		cursor: not-allowed;
	}
	.ds-btn[data-variant='primary']:disabled,
	.ds-btn[data-variant='secondary']:disabled {
		background: #e9eaea;
		border-color: #e9eaea;
		color: #aaabab;
	}
	.ds-btn[data-variant='tertiary']:disabled {
		background: transparent;
		border-color: #c9caca;
		color: #c9caca;
	}
	.ds-btn[data-variant='ghost']:disabled {
		background: transparent;
		border-color: transparent;
		color: #c9caca;
	}
</style>
