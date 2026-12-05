<script lang="ts">
	import SiteButton from '#lib/components/sfgov/ds/SiteButton.svelte';
	import Icon from '#lib/components/sfgov/ds/Icon.svelte';
	import Breadcrumbs from '#lib/components/sfgov/ds/Breadcrumbs.svelte';
	import SpecimenForms from './SpecimenForms.svelte';
	import SpecimenContent from './SpecimenContent.svelte';
	import SpecimenChrome from './SpecimenChrome.svelte';
	import './specimen.css';

	/**
	 * Specimen route for the SF.gov design-system components.
	 *
	 * Public on purpose. playwright.config.ts runs `npm run build && npm run
	 * preview`, so a dev-only guard would make this route invisible to
	 * tests/sfgov-components.e2e.ts — the axe gate that is the whole reason it
	 * exists. It is unlinked from any nav and excluded from the sitemap.
	 *
	 * The live axe result at the top is the same ruleset the e2e gate runs. It
	 * is a convenience for whoever is editing a component, not the gate itself:
	 * CI is what blocks a merge.
	 */

	type AxeState =
		| { status: 'idle' | 'running' }
		| { status: 'unavailable'; reason: string }
		| { status: 'done'; violations: { id: string; impact: string; nodes: number; help: string }[] };

	let axeState = $state<AxeState>({ status: 'idle' });

	/**
	 * The `done` variant's violations, or null in every other state.
	 *
	 * Narrowing a `$state` union inside the markup does not survive an
	 * `{:else if}` chain that narrows by ELIMINATION -- svelte-check reported
	 * `Property 'violations' does not exist` four times on the tail of this
	 * chain, while the `{:else if ... === 'unavailable'}` branch above it was
	 * fine because it tests the discriminant positively. Doing the
	 * discrimination here keeps it in TypeScript, which narrows properly, and
	 * leaves the markup checking a plain value.
	 */
	const axeViolations = $derived(axeState.status === 'done' ? axeState.violations : null);

	const crumbs = [
		{ label: 'SF.gov', href: '/' },
		{ label: 'Departments', href: '/departments' },
		{ label: 'Public Health', href: '/departments/public-health' },
		{ label: 'Environmental Health', href: '/departments/environmental-health' },
		{ label: 'Healthy Housing and Vector Control', href: '/hhvc' },
		{ label: 'Report a housing or pest problem' }
	];

	$effect(() => {
		let cancelled = false;
		axeState = { status: 'running' };
		void (async () => {
			try {
				const axe = (await import('axe-core')).default;
				const results = await axe.run(document.body, {
					runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
				});
				if (cancelled) return;
				axeState = {
					status: 'done',
					violations: results.violations.map((v) => ({
						id: v.id,
						impact: v.impact ?? 'unknown',
						nodes: v.nodes.length,
						help: v.help
					}))
				};
			} catch {
				if (cancelled) return;
				axeState = {
					status: 'unavailable',
					reason: 'axe-core is not installed. Run `npm i -D axe-core` to see live results here.'
				};
			}
		})();
		return () => {
			cancelled = true;
		};
	});
</script>

<svelte:head>
	<title>SF.gov components: specimen</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="specimen">
	<h1 class="specimen-h1">SF.gov design-system components</h1>
	<p class="specimen-lede">
		Every component in <code>src/lib/components/sfgov/ds/</code>, in every state the frames specify.
		Interactive states are real here: hover and focus the controls rather than reading a screenshot
		of them.
	</p>

	<section aria-labelledby="axe-h" class="axe-panel" data-testid="axe-panel">
		<h2 id="axe-h" class="specimen-h2">Accessibility check</h2>
		{#if axeState.status === 'running' || axeState.status === 'idle'}
			<p class="axe-line">Running axe-core against WCAG 2.1 A and AA…</p>
		{:else if axeState.status === 'unavailable'}
			<p class="axe-line">{axeState.reason}</p>
		{:else if axeViolations && axeViolations.length === 0}
			<p class="axe-line axe-pass" data-testid="axe-result">
				No WCAG 2.1 AA violations on this page.
			</p>
		{:else if axeViolations}
			<p class="axe-line axe-fail" data-testid="axe-result">
				{axeViolations.length} violation{axeViolations.length === 1 ? '' : 's'}:
			</p>
			<ul class="axe-list">
				{#each axeViolations as violation (violation.id)}
					<li>
						<code>{violation.id}</code> ({violation.impact}) ×{violation.nodes}: {violation.help}
					</li>
				{/each}
			</ul>
		{/if}
	</section>

	<!-- ACTIONS ------------------------------------------------------------ -->
	<section aria-labelledby="buttons-h" class="spec">
		<h2 id="buttons-h" class="specimen-h2">SiteButton</h2>
		<p class="spec-note">
			40px tall, 4px radius, four variants. One primary per page. Hover and focus are real CSS
			states; the third row forces them so both can be seen at once.
		</p>

		<div class="row">
			<SiteButton variant="primary">Report a problem</SiteButton>
			<SiteButton variant="secondary">Save draft</SiteButton>
			<SiteButton variant="tertiary">Cancel</SiteButton>
			<SiteButton variant="ghost">View eligibility rules</SiteButton>
		</div>
		<div class="row">
			<SiteButton variant="primary" disabled>Report a problem</SiteButton>
			<SiteButton variant="secondary" disabled>Save draft</SiteButton>
			<SiteButton variant="tertiary" disabled>Cancel</SiteButton>
			<SiteButton variant="ghost" disabled>View eligibility rules</SiteButton>
		</div>
		<div class="row">
			<SiteButton variant="primary" demoState="hover">Forced hover</SiteButton>
			<SiteButton variant="primary" demoState="focus">Forced focus</SiteButton>
			<SiteButton variant="tertiary" demoState="hover">Forced hover</SiteButton>
			<SiteButton variant="tertiary" demoState="focus">Forced focus</SiteButton>
		</div>
		<div class="row row-dark">
			<SiteButton variant="primary" onDark demoState="focus">On navy, focused</SiteButton>
			<SiteButton variant="primary" onDark>On navy</SiteButton>
		</div>
		<div class="row">
			<SiteButton iconOnly label="Search">
				<Icon src="/sfgov/icons/search.svg" decorative size={20} />
			</SiteButton>
			<span class="spec-caption">
				<code>iconOnly</code> requires <code>label</code>; the type will not compile without it.
			</span>
		</div>
	</section>

	<section aria-labelledby="crumbs-h" class="spec">
		<h2 id="crumbs-h" class="specimen-h2">Breadcrumbs</h2>
		<p class="spec-note">
			Six levels, so the middle collapses to a <code>…</code> (a real button that expands the trail).
			The current page is never a link and is never truncated.
		</p>
		<Breadcrumbs items={crumbs} />
		<p class="spec-caption">Compact, for widths under 640px:</p>
		<Breadcrumbs items={crumbs} compact />
	</section>

	<!-- FORMS -------------------------------------------------------------- -->
	<SpecimenForms />

	<!-- CONTENT ------------------------------------------------------------ -->
	<SpecimenContent />

	<!-- CHROME ------------------------------------------------------------- -->
	<SpecimenChrome />
</main>

<style>
	.specimen {
		max-width: 1080px;
		margin: 0 auto;
		padding: 48px 24px 120px;
		background: var(--color-site-surface, #fcfcfc);
		font-family: var(--site-font-body);
		color: var(--color-site-ink, #0b0c0c);
	}

	.specimen-h1 {
		margin: 0 0 12px;
		font-family: var(--site-font-display);
		font-weight: 500;
		font-size: 44px;
		line-height: 56px;
		letter-spacing: -1px;
	}

	.specimen-lede {
		margin: 0 0 40px;
		max-width: 68ch;
		font-size: 20px;
		line-height: 30px;
		color: var(--color-site-ink-secondary, #3a3e42);
		text-wrap: pretty;
	}

	.specimen-h2 {
		margin: 0 0 8px;
		font-family: var(--site-font-display);
		font-weight: 600;
		font-size: 28px;
		line-height: 38px;
		letter-spacing: -0.5px;
	}

	.spec {
		padding: 40px 0;
		border-top: 1px solid var(--color-site-border-subtle, #e9eaea);
	}

	.spec-note {
		margin: 0 0 24px;
		max-width: 72ch;
		font-size: 16px;
		line-height: 24px;
		color: var(--color-site-ink-secondary, #3a3e42);
		text-wrap: pretty;
	}

	.spec-caption {
		margin: 24px 0 12px;
		font-size: 14px;
		line-height: 20px;
		color: var(--color-site-ink-muted, #5b5f63);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 16px;
		margin-bottom: 16px;
	}

	.row-dark {
		padding: 20px;
		border-radius: 4px;
		background: var(--color-site-navy, #000925);
	}

	.axe-panel {
		margin-bottom: 8px;
		padding: 20px 24px;
		border: 1px solid var(--color-site-border-subtle, #e9eaea);
		border-radius: 4px;
		background: #ffffff;
	}

	.axe-line {
		margin: 0;
		font-size: 16px;
		line-height: 24px;
	}

	.axe-pass {
		font-weight: 700;
		color: var(--color-site-success, #026800);
	}

	.axe-fail {
		font-weight: 700;
		color: var(--color-site-danger, #ac0000);
	}

	.axe-list {
		margin: 12px 0 0;
		padding-left: 20px;
		font-size: 15px;
		line-height: 24px;
	}

	code {
		font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
		font-size: 0.9em;
	}
</style>
