/**
 * The EarthDNA reference globes. Each is served at /earthdna/<slug>; its
 * data files (globe.json, pos.bin, tax.bin, ranks.bin, layout_sculpt.bin,
 * flags.bin, from earthdna's pack_globe.py) live under `base`.
 *
 * silva: in static/earthdna/silva144/, the reference amplicon runs are placed
 *        against (PLACE_GLOBE), so it is the only globe that shows runs.
 * gtdb:  too big for the repo; nginx serves /earthdna/gtdb226/ from
 *        /data/web/earthdna-ref/gtdb226/ on arbutus. A sample: 6.5% of the t-SNE reference + 1.5M projected fragments.
 * gtdb-full: every fragment in the GTDB t-SNE reference (10.5M, earthdna pipeline/gtdb_globe_set.py --ref-shown 1
 *        --extra 0), nginx from /data/web/earthdna-ref/gtdb226full/.
 * gtdb-all: all 35.1M fragments embedded together (fastsne_cpu --sphere on Grex genoa, one 192-core node, 15-20 min
 *        per layout; earthdna pipeline/pack_gtdb_all.py), taxonomy once per genome (records.bin), nginx from
 *        /data/web/earthdna-ref/gtdb226all/.
 * silva-ref, silva-parc: all of SILVA 144 SSURef and SSUParc (earthdna SSURef / Parc builds), served by nginx
 *        like gtdb from /data/web/earthdna-ref/silva144-{ssuref,parc}/. Separate maps from NR99, so the runs'
 *        placements (made against silva144-2) don't belong on them.
 * ltplus: in static/earthdna/ltplus-2026-07/, the LTPlus July 2026 release (earthdna pipeline/ltp_prep.py): 16S rRNA
 *        genes of type strains plus the release's other sequences, with globe.json traits type_strain and
 *        type_species. Its own map, so the runs' placements don't belong on it.
 * silva-ref-relabel: the SSURef globe with SILVA's misplaced organelle labels replaced by the compartment each gene's
 *        sequence was called as (earthdna pipeline/organelle_check.py, rec3141/earthdna#11), with a note on hover and the
 *        taxonomy layout re-run on the new labels; nginx from /data/web/earthdna-ref/silva144-ssuref-relabel/.
 * motus: in static/earthdna/motus41/, one point per mOTUs-db 4.1 mOTU detected in a metagenome (earthdna
 *        pipeline/build_motus.sh); models '' (marker-gene 5-mers) and abund (co-occurrence across metagenomes).
 * motus-genomes, -full, -all: every 10 kb fragment of the 124k mOTU representative genomes (24.1M) embedded together
 *        by its 5-mers (fastsne_cpu --sphere on Grex genoa, as gtdb-all), shown at gtdb's three densities: an 11% and a
 *        30% id-hash subset (earthdna pipeline/gtdb_globe_set.py --ref-shown 0.11 / 0.30 --extra 0) and all of them
 *        (pipeline/pack_gtdb_all.py, taxonomy once per genome). nginx from /data/web/earthdna-ref/motus41genomes{,full,all}/.
 * motus-samples: in static/earthdna/motus41-samples/, one point per metagenome, similarity layout only.
 * motus-samples-map: in static/earthdna/motus41-samples-map/, the metagenomes with coordinates on a map layout
 *        (globe.json geoLayouts, not turned).
 * models: in static/earthdna/models-gtdb-genus/, one 4 kb window per GTDB genus (earthdna models_set.py) laid
 *        out by each model; globe.json `models` names them and the viewer's Model picker switches between their
 *        layouts (layout_<shape>-<key>.bin). /earthdna/evo2 redirects here.
 */
export interface Dataset {
	slug: string;
	name: string;
	base: string;
	/** data build id: change it whenever the files under base are rebuilt, so browsers fetch them fresh */
	version: string;
	/** reference release amplicon placements must name; null = no runs on this globe */
	release: string | null;
	count: number;
	/** what one point is, singular and plural */
	unit: [string, string];
	blurb: string;
	source: string;
	/** still of the sculpted globe for the picker (earthdna pipeline/render_preview.py) */
	preview: string;
	/** where the source data lives, linked after the source on the globe page */
	sourceLink?: { text: string; href: string };
	/** how points were placed, for the page text */
	method: string;
	/** false for a globe laid out by something other than fastsne (a map), so the page does not say t-SNE placed it */
	tsne?: boolean;
	/** starting point size (the slider runs 0.5 to 6); sparse globes start bigger */
	pointSize?: number;
	/** globes of one kind share a pill (the first one's name) and a Sequences menu that picks between them */
	family?: string;
	/** this globe's entry in that menu */
	variant?: string;
	/** that menu's label; default the globe's plural unit */
	familyLabel?: string;
	/** a family globe's models (globe.json `models`, first = the unsuffixed layouts), each its own entry in the menu,
	 *  so every globe of the family shows the same menu */
	models?: { key: string; label: string }[];
}

export const DATASETS: Dataset[] = [
	{
		slug: 'silva',
		name: 'SSU rRNA',
		base: '/earthdna/silva144',
		version: 'silva144-1',
		release: '144',
		count: 905628,
		unit: ['sequence', 'sequences'],
		blurb: 'Every SSU rRNA gene in SILVA 144 NR99, with your amplicon runs placed on the same map.',
		source: 'SSU rRNA sequences from SILVA 144 NR99',
		preview: '/earthdna/previews/silva.webp',
		method: '5-mer composition',
		family: 'ssu',
		variant: 'SILVA NR99 (0.9M)'
	},
	{
		slug: 'silva-ref',
		name: 'SSU Ref',
		base: '/earthdna/silva144-ssuref',
		version: 'silva144-ssuref-4',
		release: null,
		count: 9183096,
		unit: ['sequence', 'sequences'],
		blurb: 'All 9.2 million SSU rRNA genes in SILVA 144 SSURef, not just the NR99 representatives: a big download (about 145 MB).',
		source: 'SSU rRNA sequences from SILVA 144 SSURef',
		preview: '/earthdna/previews/silva-ref.webp',
		method: '5-mer composition',
		family: 'ssu',
		variant: 'SILVA SSURef (9.2M, 145 MB)'
	},
	{
		slug: 'silva-ref-relabel',
		name: 'SSU Ref',
		base: '/earthdna/silva144-ssuref-relabel',
		version: 'silva144-ssuref-relabel-4',
		release: null,
		count: 9183096,
		unit: ['sequence', 'sequences'],
		blurb: 'SILVA 144 SSURef with 144,570 genes relabelled by the compartment their sequence comes from: plant nuclear 18S that SILVA files under Chloroplast or Mitochondria, and the reverse. Hover over a point to see whether it was relabelled.',
		source: 'SSU rRNA sequences from SILVA 144 SSURef, organelle labels corrected',
		preview: '/earthdna/previews/silva-ref-relabel.webp',
		method: '5-mer composition',
		family: 'ssu',
		variant: 'SILVA SSURef, organelle labels corrected (9.2M, 145 MB)'
	},
	{
		slug: 'silva-parc',
		name: 'SSU Parc',
		base: '/earthdna/silva144-parc',
		version: 'silva144-parc-1',
		release: null,
		count: 15439037,
		unit: ['sequence', 'sequences'],
		blurb: 'All 15.4 million SSU rRNA sequences in SILVA 144 SSUParc, short and partial ones included: a very big download (about 215 MB) for a desktop with a good GPU.',
		source: 'SSU rRNA sequences from SILVA 144 SSUParc',
		preview: '/earthdna/previews/silva-parc.webp',
		method: '5-mer composition',
		family: 'ssu',
		variant: 'SILVA SSUParc (15.4M, 215 MB)'
	},
	{
		slug: 'ltplus',
		name: 'LTPlus',
		base: '/earthdna/ltplus-2026-07',
		version: 'ltplus-2026-07-2',
		release: null,
		count: 88171,
		unit: ['sequence', 'sequences'],
		blurb: 'The 88k 16S rRNA genes of LTPlus (July 2026), the Living Tree Project\'s type strains and the other sequences it adds: highlight the 22k type strains or the type species.',
		source: '16S rRNA sequences from LTPlus (All-Species Living Tree Project, July 2026 release)',
		sourceLink: { text: 'LTP', href: 'https://imedea.uib-csic.es/mmg/ltp/' },
		preview: '/earthdna/previews/ltplus.webp',
		method: '5-mer composition',
		pointSize: 1.5,
		family: 'ssu',
		variant: 'LTPlus type strains and more (88k)'
	},
	{
		slug: 'gtdb',
		name: 'GTDB',
		base: '/earthdna/gtdb226',
		version: 'gtdb226-ref30-2k-p2c4-traits',
		release: null,
		count: 3886471,
		unit: ['fragment', 'fragments'],
		blurb: '10 kb fragments of all 143k GTDB r226 species-representative genomes, bacteria and archaea; highlight cultured isolates, named species or type material.',
		source: '10 kb fragments of GTDB r226 species-representative genomes',
		preview: '/earthdna/previews/gtdb.webp',
		method: '5-mer composition',
		family: 'gtdb',
		variant: '11% (3.9M, 75 MB)'
	},
	{
		slug: 'gtdb-full',
		name: 'GTDB',
		base: '/earthdna/gtdb226full',
		version: 'gtdb226-ref30-full-1',
		release: null,
		count: 10549059,
		unit: ['fragment', 'fragments'],
		blurb: 'Every 10 kb fragment in the GTDB r226 t-SNE (10.5 million): a very big download (about 200 MB) for a desktop with a good GPU.',
		source: '10 kb fragments of GTDB r226 species-representative genomes (the whole t-SNE reference)',
		preview: '/earthdna/previews/gtdb.webp',
		method: '5-mer composition',
		family: 'gtdb',
		variant: '30% (10.5M, 200 MB)'
	},
	{
		slug: 'gtdb-all',
		name: 'GTDB',
		base: '/earthdna/gtdb226all',
		version: 'gtdb226-all-2',
		release: null,
		count: 35146244,
		unit: ['fragment', 'fragments'],
		blurb: 'All 35 million 10 kb fragments of the GTDB r226 species representatives: every one embedded together in a single t-SNE. A 400 MB download and about 1 GB of memory: desktop only.',
		source: '10 kb fragments of GTDB r226 species-representative genomes (all of them, embedded together)',
		preview: '/earthdna/previews/gtdb.webp',
		method: '5-mer composition',
		family: 'gtdb',
		variant: '100% (35.1M, 400 MB)'
	},
	{
		slug: 'motus',
		name: 'mOTUs',
		base: '/earthdna/motus41',
		version: 'motus41-4-dedup',
		release: null,
		count: 119562,
		unit: ['mOTU', 'mOTUs'],
		blurb: 'Every species-level cluster (mOTU) of mOTUs-db 4.1 found in a metagenome, placed by its marker gene 5-mers or by which of 115k metagenomes it occurs in: switch under Model.',
		source: 'mOTUs-db 4.1 species-level clusters (GTDB r226 taxonomy)',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus.webp',
		method: 'marker gene 5-mers or co-occurrence across metagenomes (pick one under Model)',
		pointSize: 1.5,
		family: 'motus',
		variant: 'mOTUs (120k)',
		familyLabel: 'Points',
		models: [
			{ key: '', label: 'Marker gene 5-mers' },
			{ key: 'abund', label: 'Co-occurrence' }
		]
	},
	{
		slug: 'motus-genomes',
		name: 'mOTUs',
		base: '/earthdna/motus41genomes',
		version: 'motus41genomes-all-11',
		release: null,
		count: 2648670,
		unit: ['fragment', 'fragments'],
		blurb: '10 kb fragments of the representative genome of every mOTUs-db 4.1 mOTU (124k genomes, 24 million fragments, all embedded together), placed by their 5-mers: an 11% sample.',
		source: '10 kb fragments of the mOTUs-db 4.1 representative genomes (GTDB r226 taxonomy)',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus-genomes.webp',
		method: 'genome 5-mers',
		family: 'motus',
		variant: 'Genome fragments 11% (2.6M, 50 MB)',
		familyLabel: 'Points'
	},
	{
		slug: 'motus-genomes-full',
		name: 'mOTUs',
		base: '/earthdna/motus41genomesfull',
		version: 'motus41genomes-all-30',
		release: null,
		count: 7223276,
		unit: ['fragment', 'fragments'],
		blurb: '30% of the 10 kb fragments of the mOTUs-db 4.1 representative genomes (7.2 million): a big download (about 130 MB) for a desktop with a good GPU.',
		source: '10 kb fragments of the mOTUs-db 4.1 representative genomes (GTDB r226 taxonomy), a 30% sample',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus-genomes.webp',
		method: 'genome 5-mers',
		family: 'motus',
		variant: 'Genome fragments 30% (7.2M, 135 MB)',
		familyLabel: 'Points'
	},
	{
		slug: 'motus-genomes-all',
		name: 'mOTUs',
		base: '/earthdna/motus41genomesall',
		version: 'motus41genomes-all-100',
		release: null,
		count: 24073986,
		unit: ['fragment', 'fragments'],
		blurb: 'All 24 million 10 kb fragments of the mOTUs-db 4.1 representative genomes, embedded together in a single t-SNE. A 275 MB download and about 700 MB of memory: desktop only.',
		source: '10 kb fragments of the mOTUs-db 4.1 representative genomes (GTDB r226 taxonomy), all of them',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus-genomes.webp',
		method: 'genome 5-mers',
		family: 'motus',
		variant: 'Genome fragments 100% (24.1M, 275 MB)',
		familyLabel: 'Points'
	},
	{
		slug: 'motus-samples',
		name: 'mOTU-Samples',
		base: '/earthdna/motus41-samples',
		version: 'motus41-samples-9-rankpct',
		release: null,
		count: 114160,
		unit: ['metagenome', 'metagenomes'],
		blurb: 'The 114k public metagenomes profiled by mOTUs-db 4.1, placed by their mOTU composition and labelled by their most abundant taxon.',
		source: 'metagenomes profiled by mOTUs-db 4.1, labelled by their most abundant taxon',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus-samples.webp',
		method: 'mOTU composition (Hellinger distance)',
		pointSize: 1.5,
		family: 'motus-samples',
		variant: 'mOTU composition (all 114k)'
	},
	{
		slug: 'motus-samples-map',
		name: 'mOTU-Samples',
		base: '/earthdna/motus41-samples-map',
		version: 'motus41-samples-map-8-rankpct',
		release: null,
		count: 83343,
		unit: ['metagenome', 'metagenomes'],
		blurb: 'The 83k mOTUs-db 4.1 metagenomes that have coordinates, on the Earth where they were sampled.',
		source: 'mOTUs-db 4.1 metagenomes with coordinates',
		sourceLink: { text: 'motus-db.org', href: 'https://motus-db.org' },
		preview: '/earthdna/previews/motus-samples-map.webp',
		method: 'where they were sampled',
		tsne: false,
		pointSize: 2,
		family: 'motus-samples',
		variant: 'Geography (83k with coordinates)'
	},
	{
		slug: 'models',
		name: 'DNA models',
		base: '/earthdna/models-gtdb-genus',
		version: 'models-genus4k-2-20b',
		release: null,
		count: 28850,
		unit: ['window', 'windows'],
		blurb: 'One 4 kb window from every GTDB genus, placed by DNA language models (Evo 2 20B and 7B, DNABERT-S) or by 5-mers: switch models and watch the map change.',
		source: '4 kb windows, one per GTDB r226 genus',
		preview: '/earthdna/previews/models.webp',
		method: 'DNA language model embeddings (pick one under Model)',
		pointSize: 1.5
	}
];

/** old slugs that now live elsewhere */
export const MOVED: Record<string, string> = { evo2: 'models' };

export const datasetBySlug = (slug: string) => DATASETS.find((d) => d.slug === slug);

/** the other globes in d's family, d included (just d when it has none) */
/** a family's menu: one entry per globe, or per model of a globe that has several; value `slug` or `slug:model` */
export const familyMenu = (d: Dataset) =>
	familyOf(d).flatMap((v) =>
		v.models && v.models.length > 1
			? v.models.map((m) => ({ value: m.key ? `${v.slug}:${m.key}` : v.slug, text: `${v.variant ?? v.name} · ${m.label}` }))
			: [{ value: v.slug, text: v.variant ?? v.name }]
	);

export const familyOf = (d: Dataset) => (d.family ? DATASETS.filter((x) => x.family === d.family) : [d]);

/** one globe per pill and landing card: each family's first */
export const PILLS = DATASETS.filter((d) => familyOf(d)[0] === d);
