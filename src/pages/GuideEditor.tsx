import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { Bold, Code, Columns2, Eye, Heading2, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, OctagonAlert, PenLine, Save, ShieldAlert } from 'lucide-react';
import { supabase, uploadWithProgress, safeName, type Guide } from '../lib/supabase';
import { CATEGORIES } from '../lib/categories';
import { slugify } from '../lib/format';
import { getIdentity } from '../lib/identity';
import Markdown from '../components/Markdown';
import { Field, PageHeader, Spinner, useToast } from '../components/ui';

const MODELE = `Une ou deux phrases : la cause et la solution.

## Symptôme

Ce qu'on voit à l'écran (collez une capture avec Ctrl+V).

## Cause

Pourquoi ça arrive.

## Solution

1. Première étape.
2. Deuxième étape.

## Vérification

Comment être sûr que c'est réglé.
`;

type Draft = Omit<Guide, 'id' | 'views' | 'created_at' | 'updated_at' | 'slug' | 'last_editor'> & { codesText: string; concerneText: string };

export default function GuideEditor() {
	const { slug } = useParams();
	const [params] = useSearchParams();
	const editing = Boolean(slug);
	const nav = useNavigate();
	const toast = useToast();
	const who = getIdentity();
	const area = useRef<HTMLTextAreaElement>(null);
	const [id, setId] = useState<string | null>(null);
	const [loading, setLoading] = useState(editing);
	const [saving, setSaving] = useState(false);
	const [uploading, setUploading] = useState(0);
	const [view, setView] = useState<'ecrire' | 'apercu' | 'cote'>('cote');
	const [d, setD] = useState<Draft>({
		title: params.get('titre') ?? '',
		summary: '',
		category: (params.get('categorie') as Draft['category']) ?? 'postes',
		codes: [],
		codesText: '',
		level: 'facile',
		duration: '',
		concerne: [],
		concerneText: '',
		content: MODELE,
		author_name: who?.pseudo ?? '',
		city: who?.ville ?? '',
	});
	const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

	useEffect(() => {
		if (!editing) return;
		supabase
			.from('guides')
			.select('*')
			.eq('slug', slug!)
			.single()
			.then(({ data }) => {
				if (data) {
					const g = data as Guide;
					setId(g.id);
					const { last_editor: _le, ...rest } = g;
					setD({ ...rest, codesText: g.codes.join(', '), concerneText: g.concerne.join(', ') });
				}
				setLoading(false);
			});
	}, [slug, editing]);

	/* Insère du texte autour de la sélection */
	function wrap(before: string, after = '', placeholder = '') {
		const ta = area.current;
		if (!ta) return setD((x) => ({ ...x, content: x.content + before + placeholder + after }));
		const { selectionStart: s, selectionEnd: e, value } = ta;
		const sel = value.slice(s, e) || placeholder;
		const next = value.slice(0, s) + before + sel + after + value.slice(e);
		set('content', next);
		requestAnimationFrame(() => {
			ta.focus();
			ta.setSelectionRange(s + before.length, s + before.length + sel.length);
		});
	}
	function linePrefix(prefix: string) {
		const ta = area.current;
		if (!ta) return;
		const { selectionStart: s, selectionEnd: e, value } = ta;
		const start = value.lastIndexOf('\n', s - 1) + 1;
		const block = value.slice(start, e).split('\n').map((l, i) => prefix.replace('#', String(i + 1)) + l).join('\n');
		set('content', value.slice(0, start) + block + value.slice(e));
		requestAnimationFrame(() => ta.focus());
	}

	async function uploadImages(files: File[]) {
		const images = files.filter((f) => f.type.startsWith('image/'));
		if (!images.length) return;
		setUploading((n) => n + images.length);
		for (const f of images) {
			try {
				const name = f.name && f.name !== 'image.png' ? safeName(f.name) : `capture-${Date.now()}.png`;
				const path = `guides/${crypto.randomUUID()}-${name}`;
				await uploadWithProgress('images', path, f);
				wrap(`\n![${name.replace(/\.[^.]+$/, '')}](storage://images/${path})\n`);
			} catch (e) {
				toast((e as Error).message, 'err');
			}
			setUploading((n) => n - 1);
		}
	}

	async function save(e: React.FormEvent) {
		e.preventDefault();
		setSaving(true);
		const row = {
			title: d.title.trim(),
			summary: d.summary.trim(),
			category: d.category,
			codes: d.codesText.split(/[,;\n]/).map((c) => c.trim()).filter(Boolean),
			concerne: d.concerneText.split(/[,;\n]/).map((c) => c.trim()).filter(Boolean),
			level: d.level || null,
			duration: d.duration?.trim() || null,
			content: d.content,
			author_name: d.author_name?.trim() || null,
			city: d.city?.trim() || null,
			last_editor: who ? [who.pseudo, who.ville].filter(Boolean).join(' · ') : null,
		};
		let finalSlug = slug;
		let error;
		if (editing && id) {
			({ error } = await supabase.from('guides').update(row).eq('id', id));
		} else {
			const base = slugify(row.title) || 'guide';
			const { data: taken } = await supabase.from('guides').select('slug').like('slug', `${base}%`);
			const used = new Set((taken ?? []).map((t) => t.slug));
			finalSlug = base;
			for (let i = 2; used.has(finalSlug); i++) finalSlug = `${base}-${i}`;
			({ error } = await supabase.from('guides').insert({ ...row, slug: finalSlug }));
		}
		setSaving(false);
		if (error) return toast(error.message, 'err');
		toast(editing ? 'Guide mis à jour' : 'Guide publié, merci !');
		nav(`/guides/${finalSlug}`);
	}

	if (loading) return <Spinner />;

	const tools = [
		{ icon: Heading2, title: 'Titre de section', run: () => linePrefix('## ') },
		{ icon: Bold, title: 'Gras', run: () => wrap('**', '**', 'texte') },
		{ icon: Italic, title: 'Italique', run: () => wrap('_', '_', 'texte') },
		{ icon: Code, title: 'Code / nom de fichier', run: () => wrap('`', '`', 'cert_override.txt') },
		{ icon: ListOrdered, title: 'Étapes numérotées', run: () => linePrefix('#. ') },
		{ icon: List, title: 'Liste', run: () => linePrefix('- ') },
		{ icon: Link2, title: 'Lien', run: () => wrap('[', '](https://)', 'texte du lien') },
		{ icon: ShieldAlert, title: 'Encadré « Attention »', run: () => wrap('\n> [!WARNING] Attention\n> ', '\n', 'Texte de l’avertissement') },
		{ icon: OctagonAlert, title: 'Encadré « Danger »', run: () => wrap('\n> [!DANGER] Ne pas faire\n> ', '\n', 'Ce qu’il ne faut surtout pas faire') },
	];

	return (
		<form onSubmit={save}>
			<PageHeader
				title={editing ? 'Modifier le guide' : 'Nouveau guide'}
				text="Écrivez comme à un collègue au téléphone : la solution d'abord, les détails ensuite."
				actions={
					<>
						<button type="button" className="btn-ghost" onClick={() => nav(-1)}>
							Annuler
						</button>
						<button className="btn-primary" disabled={saving || uploading > 0}>
							{saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
							{editing ? 'Enregistrer' : 'Publier'}
						</button>
					</>
				}
			/>

			<div className="mb-5 flex items-start gap-3 rounded-xl border border-amber/30 bg-amber-soft px-4 py-3 text-sm text-body">
				<ShieldAlert size={18} className="mt-0.5 shrink-0 text-amber" />
				<span>
					Ni mot de passe, ni identifiant, ni donnée de contribuable dans les guides ou les captures. Décrivez la manipulation, pas les données.
				</span>
			</div>

			<div className="card space-y-4 p-5">
				<Field label="Titre (le problème tel qu'il apparaît à l'écran)">
					<input className="input text-base font-bold" required minLength={3} value={d.title} onChange={(e) => set('title', e.target.value)} placeholder="ex. L'imprimante reste « hors ligne » après redémarrage" />
				</Field>
				<Field label="Résumé en une phrase">
					<input className="input" value={d.summary} onChange={(e) => set('summary', e.target.value)} placeholder="La cause et la solution, en bref." />
				</Field>
				<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
					<Field label="Thème">
						<select className="input" value={d.category} onChange={(e) => set('category', e.target.value as Draft['category'])}>
							{CATEGORIES.map((c) => (
								<option key={c.slug} value={c.slug}>
									{c.label}
								</option>
							))}
						</select>
					</Field>
					<Field label="Niveau">
						<select className="input" value={d.level ?? ''} onChange={(e) => set('level', (e.target.value || null) as Draft['level'])}>
							<option value="facile">Facile</option>
							<option value="moyen">Moyen</option>
							<option value="avancé">Avancé</option>
						</select>
					</Field>
					<Field label="Durée">
						<input className="input" value={d.duration ?? ''} onChange={(e) => set('duration', e.target.value)} placeholder="5 min" />
					</Field>
					<Field label="Code(s) d'erreur" hint="Séparés par des virgules">
						<input className="input font-mono" value={d.codesText} onChange={(e) => set('codesText', e.target.value)} placeholder="SEC_ERROR_…" />
					</Field>
				</div>
				<div className="grid gap-4 sm:grid-cols-3">
					<Field label="Concerne" hint="Logiciels ou applications, séparés par des virgules">
						<input className="input" value={d.concerneText} onChange={(e) => set('concerneText', e.target.value)} placeholder="Firefox, GID" />
					</Field>
					<Field label="Auteur (pseudo)">
						<input className="input" value={d.author_name ?? ''} onChange={(e) => set('author_name', e.target.value)} />
					</Field>
					<Field label="Ville">
						<input className="input" value={d.city ?? ''} onChange={(e) => set('city', e.target.value)} />
					</Field>
				</div>
			</div>

			<div className="card mt-5 overflow-hidden">
				<div className="flex flex-wrap items-center gap-1 border-b border-line bg-panel px-2 py-1.5">
					{tools.map(({ icon: Icon, title, run }) => (
						<button key={title} type="button" className="btn-icon" title={title} onClick={run}>
							<Icon size={17} />
						</button>
					))}
					<label className="btn-icon cursor-pointer" title="Ajouter une image (ou collez avec Ctrl+V)">
						{uploading ? <Loader2 size={17} className="animate-spin" /> : <ImagePlus size={17} />}
						<input type="file" accept="image/*" multiple hidden onChange={(e) => uploadImages([...(e.target.files ?? [])])} />
					</label>
					<div className="ml-auto flex rounded-lg border border-line p-0.5">
						{(
							[
								['ecrire', PenLine, 'Écrire'],
								['cote', Columns2, 'Côte à côte'],
								['apercu', Eye, 'Aperçu'],
							] as const
						).map(([v, Icon, label]) => (
							<button
								key={v}
								type="button"
								onClick={() => setView(v)}
								className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold ${view === v ? 'bg-surface-2 text-ink' : 'text-muted'} ${v === 'cote' ? 'hidden lg:flex' : ''}`}
							>
								<Icon size={14} /> {label}
							</button>
						))}
					</div>
				</div>
				<div className={`grid ${view === 'cote' ? 'lg:grid-cols-2' : ''}`}>
					{view !== 'apercu' && (
						<textarea
							ref={area}
							value={d.content}
							onChange={(e) => set('content', e.target.value)}
							onPaste={(e) => {
								const files = [...e.clipboardData.files];
								if (files.some((f) => f.type.startsWith('image/'))) {
									e.preventDefault();
									uploadImages(files);
								}
							}}
							onDrop={(e) => {
								const files = [...e.dataTransfer.files];
								if (files.length) {
									e.preventDefault();
									uploadImages(files);
								}
							}}
							spellCheck
							className="min-h-[32rem] w-full resize-y bg-bg p-5 font-mono text-[13.5px] leading-6 text-ink outline-none"
						/>
					)}
					{view !== 'ecrire' && (
						<div className={`max-h-[48rem] overflow-y-auto p-6 ${view === 'cote' ? 'hidden border-l border-line lg:block' : ''}`}>
							<Markdown source={d.content} />
						</div>
					)}
				</div>
			</div>
		</form>
	);
}
