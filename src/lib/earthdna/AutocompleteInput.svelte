<script lang="ts">
	// Ported from danaSeq illumina_amplicon viz (viz/src/components/AutocompleteInput.svelte),
	// restyled to this app's slate palette. Adds weight (bigger first within a match tier, so a common
	// taxon beats a rare one of a similar name) and detail (a note beside each suggestion).
	interface Props {
		value?: string;
		placeholder?: string;
		label?: string;
		candidates?: string[];
		maxSuggestions?: number;
		onPick?: ((s: string) => void) | null;
		onSubmit?: ((s: string) => void) | null; // Enter with no suggestion showing: the text as typed
		onType?: (() => void) | null; // fired on manual edits only — pick() sets the value directly
		onClear?: (() => void) | null; // given: an × in the box empties it and calls this
		// Extra strings to search for besides what was typed, so a name that has
		// been retired can still lead to the one that replaced it. Returns the
		// query first; anything after it is a synonym and ranks below a direct hit.
		expand?: ((q: string) => string[]) | null;
		weight?: ((s: string) => number) | null;
		detail?: ((s: string) => string) | null;
	}

	let {
		value = $bindable(''),
		placeholder = '',
		label = '',
		candidates = [],
		maxSuggestions = 8,
		onPick = null,
		onSubmit = null,
		onType = null,
		onClear = null,
		expand = null,
		weight = null,
		detail = null
	}: Props = $props();

	let focused = $state(false);
	let selectedIdx = $state(-1);

	// Ranked, because the cut to maxSuggestions decides what the reader believes
	// exists: what the query starts, then what merely contains it, then names
	// reached through a synonym; alphabetical within each.
	let suggestions = $derived.by(() => {
		if (!value || !focused) return [];
		const needles = expand ? expand(value) : [value.toLowerCase()];
		if (!needles.length) return [];
		const [query, ...synonyms] = needles;

		const rank = (c: string) => {
			const lc = c.toLowerCase();
			if (lc.startsWith(query)) return 0;
			if (lc.includes(query)) return 1;
			if (synonyms.some((n) => lc.startsWith(n))) return 2;
			if (synonyms.some((n) => lc.includes(n))) return 3;
			return -1;
		};

		const hits = candidates.map((c) => ({ c, r: rank(c), w: 0 })).filter((x) => x.r >= 0);
		if (weight) for (const x of hits) x.w = weight(x.c);
		return hits
			.sort((a, b) => a.r - b.r || b.w - a.w || a.c.localeCompare(b.c))
			.slice(0, maxSuggestions)
			.map((x) => x.c);
	});

	function pick(s: string) {
		value = s;
		focused = false;
		selectedIdx = -1;
		if (onPick) onPick(s);
	}

	function handleKeydown(e: KeyboardEvent) {
		if (!suggestions.length) {
			if (e.key === 'Enter' && onSubmit && value.trim()) { e.preventDefault(); focused = false; onSubmit(value); }
			return;
		}
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIdx = Math.min(selectedIdx + 1, suggestions.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIdx = Math.max(selectedIdx - 1, -1);
		} else if (e.key === 'Enter') {
			e.preventDefault();
			pick(suggestions[Math.max(0, selectedIdx)]);
		} else if (e.key === 'Escape') {
			focused = false;
		} else {
			selectedIdx = -1;
		}
	}
</script>

<label class="block relative">
	{#if label}
		<span class="text-xs text-slate-400">{label}</span>
	{/if}
	<input
		type="text"
		bind:value
		{placeholder}
		oninput={() => { focused = true; onType?.(); }}
		onfocus={() => (focused = true)}
		onblur={() => setTimeout(() => (focused = false), 150)}
		onkeydown={handleKeydown}
		class="mt-1 w-full rounded border border-slate-700 bg-slate-800/60 px-2 py-1 {onClear && value ? 'pr-7' : ''} text-sm text-slate-100 placeholder-slate-500 focus:border-ocean-500 focus:outline-none"
	/>
	{#if onClear && value}
		<button
			type="button"
			aria-label="Clear the search"
			title="Clear"
			class="absolute right-1 bottom-0.5 px-1.5 py-0.5 text-base leading-none text-slate-400 hover:text-slate-100"
			onclick={() => { value = ''; onClear?.(); }}
		>&times;</button>
	{/if}
	{#if suggestions.length > 0 && focused}
		<ul class="absolute z-50 mt-1 w-full rounded border border-slate-700 bg-slate-900 shadow-lg max-h-48 overflow-y-auto">
			{#each suggestions as s, i}
				<li>
					<button
						type="button"
						class="w-full text-left px-2 py-1 text-xs truncate {i === selectedIdx ? 'bg-ocean-600 text-white' : 'text-slate-300 hover:bg-slate-800'}"
						onmousedown={() => pick(s)}
					>
						{s}{#if detail}<span class="ml-2 text-[10px] {i === selectedIdx ? 'text-ocean-100' : 'text-slate-500'}">{detail(s)}</span>{/if}
					</button>
				</li>
			{/each}
		</ul>
	{/if}
</label>
