<script lang="ts">
	// The drill-down taxa picker of danaSeq illumina_amplicon viz (viz/src/components/Sidebar.svelte,
	// Taxonomy section), driving the EarthDNA globe: the list ranks the taxa at one rank inside the
	// picked taxon, a row drills into it, "Up" walks back, and the search jumps to any taxon.
	import AutocompleteInput from './AutocompleteInput.svelte';
	import { expandTaxonQuery, NONE, type RankedTaxon, type Taxa, type Taxon } from './taxa';

	interface Props {
		taxa: Taxa;
		view: (level: number, filter: Taxon | null, mark?: Taxon | null) => RankedTaxon[];
		asvsShown?: boolean;
		version?: number; // bumped when the ASVs arrive, so the ASV counts refresh
	}
	let { taxa, view, asvsShown = false, version = 0 }: Props = $props();

	const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
	// the rank coloured when nothing is picked: class, which splits each globe into readable regions
	let base = $state(taxa.start ?? Math.max(0, taxa.levels.indexOf('class')));
	let stack = $state<Taxon[]>([]);
	let query = $state('');
	// a row's + marks its taxon: the globe shows every point carrying it while the list stays where it is
	let mark = $state<Taxon | null>(null);
	let filter = $derived(stack.length ? stack[stack.length - 1] : null);
	// a "contains" search lists its points at the Colour by level; a picked taxon lists the level below it, and
	// one picked from a "contains" list keeps to the points of that search
	let level = $derived(filter ? (filter.rank < 0 ? base : Math.min(filter.rank + 1, taxa.levels.length - 1)) : base);
	let ranked = $state<RankedTaxon[]>([]);

	// the globe colours every taxon; the list draws the first rows (a GTDB species list has 143k)
	const PAGE = 300;
	let shown = $state(PAGE);
	$effect(() => {
		void version;
		ranked = view(level, filter, mark);
		shown = PAGE;
	});

	let candidates = $derived(taxa.searchNames ?? [...new Set(taxa.names.flat().filter(Boolean))]);

	/** Show this lineage, deepest taxon picked; Up then walks back through its ancestors. */
	export function show(lineage: Taxon[] | null) {
		stack = lineage ?? [];
		query = '';
		mark = null;
	}

	// a row drills into its taxon; from the top list the path starts at the top rank, so every level above stays reachable
	// the unclassified row goes straight to the first deeper rank where its points have names (none above have any)
	function pickRow(item: RankedTaxon) {
		if (item.code === NONE) {
			const to = (item.next ?? level + 1) - 1;
			const name = `unclassified ${taxa.levels[level]}` + (to > level ? `–${taxa.levels[to]}` : '');
			stack = [...stack, { rank: to, code: NONE, from: level, name, parent: filter, contains: filter?.contains, within: filter?.contains ? (filter.within ?? filter.name) : undefined }];
			return;
		}
		if (!filter && taxa.at) { stack = taxa.at(level, item.code); return; }
		stack = [...stack, { rank: level, code: item.code, name: item.name, contains: filter?.contains, within: filter?.contains ? (filter.within ?? filter.name) : undefined }];
	}
	// a crumb names its taxon; a "contains" search says so
	const crumb = (t: Taxon) => (t.rank < 0 ? `${t.name} present` : t.name);
	// with "contains" data and taxonomy shown, + on a row searches for that taxon: every point carrying it
	let anyOf = $derived(!!taxa.searchNames && taxa.noun !== 'category');
	async function searchFor(name: string) {
		const found = await taxa.find(name);
		if (found?.length === 1 && found[0].contains) { mark = found[0]; query = name; markFromSearch = false; }
		else if (found) show(found);
	}

	// a search goes to the taxon's place in the list (its lineage of predominant taxa) and, where the globe knows
	// which points contain it, shows all of those; with no such place the list shows the points containing it
	let markFromSearch = false;
	async function navigateToTaxon(name: string) {
		const found = await taxa.find(name);
		const at = found?.length === 1 && found[0].contains ? taxa.lineage?.(name) : null;
		if (at) { show(at); mark = found![0]; query = name; markFromSearch = true; }
		else if (found) show(found);
	}
</script>

<div class="picker">
	<AutocompleteInput
		bind:value={query}
		placeholder={taxa.noun === 'category' ? (taxa.searchNames ? 'Find a category or taxon, e.g. Marine, Prevotella' : 'Find a category, e.g. Marine') : (taxa.findId ? 'Find a taxon or sequence id' : 'Find a taxon, e.g. Pseudomonadota')}
		{candidates}
		expand={expandTaxonQuery}
		weight={taxa.count}
		detail={taxa.describe}
		onPick={navigateToTaxon}
		onSubmit={taxa.findId ? (q) => taxa.findId!(q) : null}
		onClear={() => { if (!mark || markFromSearch) stack = []; mark = null; }}
	/>

	<!-- with a taxon picked the menu reads Selected; choosing a level there clears the pick -->
	<label class="rankpick">
		<span>Colour by</span>
		<select value={stack.length ? -1 : base} onchange={(e) => { base = +e.currentTarget.value; stack = []; query = ""; mark = null; }}>
			{#if stack.length}<option value={-1}>Selected</option>{/if}
			{#each taxa.levels as l, i}
				<option value={i}>{taxa.predominant ? `Predominant ${l}` : cap(l)}</option>
			{/each}
		</select>
	</label>

	<div class="head">
		<span>{cap(taxa.levels[level])} ({ranked.length.toLocaleString()})</span>
		<span class="cols"><span>refs</span>{#if asvsShown}<span>ASVs</span>{/if}</span>
	</div>
	<ul class="rows">
		{#if stack.length}
			<!-- the whole path: each step above the current one goes back to it -->
			<li class="crumbs">
				<button class="up" onclick={() => (stack = [])}>All</button>
				{#each stack as t, k}
					<span class="sep">&rsaquo;</span>
					{#if k < stack.length - 1}
						<button class="up" onclick={() => (stack = stack.slice(0, k + 1))}>{crumb(t)}</button>
					{:else}
						<span class="here">{crumb(t)}</span>
					{/if}
				{/each}
			</li>
		{/if}
		{#each ranked.slice(0, shown) as item (item.code)}
			<li>
				<button
					class="taxon"
					disabled={(item.code === NONE && item.next === undefined) || (filter !== null && level === filter.rank)}
					onclick={() => pickRow(item)}
				>
					<span class="sw" style="background:{item.color}"></span>
					<span class="nm" class:unc={item.code === NONE}>{item.name}</span>
					<span class="n">{item.count.toLocaleString()}</span>
					{#if asvsShown}<span class="n">{(item.asvs ?? 0).toLocaleString()}</span>{/if}
				</button>
				{#if anyOf && item.code !== NONE}
					<button class="any" title="Every {taxa.noun === 'category' ? 'point' : 'sample'} containing {item.name}" aria-label="Every sample containing {item.name}" onclick={() => searchFor(item.name)}>+</button>
				{/if}
			</li>
		{/each}
		{#if ranked.length > shown}
			<li>
				<button class="up" onclick={() => (shown += 10 * PAGE)}>
					Show {Math.min(10 * PAGE, ranked.length - shown).toLocaleString()} more of {(ranked.length - shown).toLocaleString()}
				</button>
			</li>
		{/if}
	</ul>
</div>

<style>
	/* fills the card it sits in; only the list scrolls */
	.picker { display: flex; flex-direction: column; gap: 8px; padding: 10px 12px 10px; min-width: 0; min-height: 0; }
	.rankpick { display: flex; align-items: center; gap: 8px; font-size: 0.75rem; color: var(--muted); }
	.rankpick select { flex: 1; font: inherit; font-size: 0.8rem; color: var(--ink); background: rgba(255, 255, 255, 0.04); border: 1px solid var(--line); border-radius: 6px; padding: 3px 6px; }
	.head { display: flex; gap: 8px; font-size: 0.68rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); }
	.cols { margin-left: auto; display: flex; gap: 8px; padding-right: 6px; }
	.cols span { width: 4rem; text-align: right; }
	.rows { list-style: none; margin: 0; padding: 0; display: grid; align-content: start; gap: 1px; flex: 1 1 auto; min-height: 0; overflow-y: auto; }
	.up { width: 100%; text-align: left; font: inherit; font-size: 0.78rem; color: #38bdf8; background: transparent; border: 0; border-bottom: 1px solid var(--line); padding: 4px 6px; margin-bottom: 2px; cursor: pointer; }
	.crumbs { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 4px; border-bottom: 1px solid var(--line); padding: 2px 0 4px; margin-bottom: 2px; font-size: 0.78rem; }
	.crumbs .up { width: auto; border: 0; padding: 1px 3px; margin: 0; border-radius: 4px; }
	.crumbs .sep { color: var(--muted); }
	.crumbs .here { color: var(--ink); padding: 1px 3px; }
	.rows li { display: flex; align-items: start; }
	.any { flex: none; font: inherit; font-size: 0.8rem; line-height: 1; color: #38bdf8; background: transparent; border: 0; border-radius: 4px; padding: 4px 5px; cursor: pointer; }
	.any:hover { background: rgba(255, 255, 255, 0.08); }
	.up:hover, .taxon:hover:not(:disabled) { background: rgba(255, 255, 255, 0.05); }
	.taxon { width: 100%; min-width: 0; display: grid; grid-template-columns: 9px minmax(0, 1fr) auto auto; align-items: start; gap: 8px; text-align: left; font: inherit; font-size: 0.8rem; color: var(--ink); background: transparent; border: 0; border-radius: 5px; padding: 3px 6px; cursor: pointer; }
	.taxon:disabled { cursor: default; }
	.sw { width: 9px; height: 9px; border-radius: 50%; margin-top: 0.32em; }
	/* min-width: 0 lets a long name wrap rather than shove the counts off the row */
	.nm { min-width: 0; overflow-wrap: anywhere; }
	.nm.unc { color: var(--muted); font-style: italic; }
	.n { width: 4rem; text-align: right; font-family: var(--f-data); font-size: 0.7rem; color: var(--muted); font-variant-numeric: tabular-nums; }

	@media (max-width: 640px) { .rows { max-height: 40dvh; } }
</style>
