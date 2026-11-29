<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<!-- Anonymous browsing is supported on purpose: the mockups come from
     static modules, so a stakeholder can read them without an account.
     What is not acceptable is doing it silently -- the `edits` INSERT
     policy only accepts a row whose user_id is the caller, so nothing a
     signed-out visitor types can be saved, and before this banner the
     edit simply vanished on reload with no signal. EditTarget also
     drops the affordance entirely. -->
<div
	class="border-b border-sfds-amber bg-sfds-amber-l1 px-4 py-2 text-sm text-sfds-black"
	role="status"
>
	<strong class="font-semibold">Viewing signed out.</strong> You can read every mockup, but editing
	is disabled because edits cannot be saved without an account.
	<a href={resolve('/login')} class="font-semibold underline underline-offset-2">Sign in</a> to edit.
</div>
