import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { FileBox, Link2, Loader2, Search, UploadCloud, Upload, X } from 'lucide-react';
import { supabase, uploadWithProgress, safeName, type Guide, type Resource, type ResourceKind } from '../lib/supabase';
import { CATEGORIES } from '../lib/categories';
import { formatSize } from '../lib/format';
import { getIdentity } from '../lib/identity';
import ResourceRow, { KINDS } from '../components/ResourceRow';
import { Empty, Field, Modal, PageHeader, Spinner, useToast } from '../components/ui';

const MAX = 50 * 1024 * 1024;

function guessKind(name: string): ResourceKind {
	const e = name.split('.').pop()?.toLowerCase() ?? '';
	if (['exe', 'msi', 'zip', '7z', 'rar', 'jar', 'iso'].includes(e)) return 'programme';
	if (['bat', 'cmd', 'ps1', 'vbs', 'sh', 'py', 'reg'].includes(e)) return 'script';
	if (['xls', 'xlsx', 'ods'].includes(e)) return 'canevas';
	if (['pdf', 'doc', 'docx', 'ppt', 'pptx', 'txt', 'odt'].includes(e)) return 'document';
	return 'outil';
}

function UploadForm({ onDone }: { onDone: () => void }) {
	const toast = useToast();
	const who = getIdentity();
	const [guides, setGuides] = useState<Pick<Guide, 'id' | 'title'>[]>([]);
	const [file, setFile] = useState<File | null>(null);
	const [externe, setExterne] = useState(false);
	const [drag, setDrag] = useState(false);
	const [progress, setProgress] = useState<number | null>(null);
	const [f, setF] = useState({
		kind: 'programme' as ResourceKind,
		name: '',
		version: '',
		description: '',
		category: '',
		guide_id: '',
		external_url: '',
		tags: '',
		author_name: who?.pseudo ?? '',
		city: who?.ville ?? '',
	});
	const set = (k: keyof typeof f, v: string) => setF((x) => ({ ...x, [k]: v }));

	useEffect(() => {
		supabase.from('guides').select('id,title').order('title').then(({ data }) => setGuides(data ?? []));
	}, []);

	function pick(fl?: File | null) {
		if (!fl) return;
		if (fl.size > MAX) {
			toast(`${fl.name} fait ${formatSize(fl.size)} : la limite est de 50 Mo. Utilisez un lien externe.`, 'err');
			setExterne(true);
			return;
		}
		setFile(fl);
		setF((x) => ({ ...x, kind: guessKind(fl.name), name: x.name || fl.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ') }));
	}

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		if (!externe && !file) return toast('Choisissez un fichier.', 'err');
		try {
			let file_path: string | null = null;
			if (!externe && file) {
				file_path = `${f.kind}/${crypto.randomUUID()}/${safeName(file.name)}`;
				setProgress(0);
				await uploadWithProgress('fichiers', file_path, file, setProgress);
			}
			const { error } = await supabase.from('resources').insert({
				kind: f.kind,
				name: f.name.trim(),
				version: f.version.trim() || null,
				description: f.description.trim(),
				category: f.category || null,
				guide_id: f.guide_id || null,
				tags: f.tags.split(/[,;]/).map((t) => t.trim()).filter(Boolean),
				external_url: externe ? f.external_url.trim() : null,
				file_path,
				file_name: file && !externe ? file.name : null,
				file_size: file && !externe ? file.size : null,
				mime_type: file && !externe ? file.type || null : null,
				author_name: f.author_name.trim() || null,
				city: f.city.trim() || null,
			});
			if (error) {
				if (file_path) await supabase.storage.from('fichiers').remove([file_path]);
				throw error;
			}
			toast('Fichier partagé, merci !');
			onDone();
		} catch (err) {
			toast((err as Error).message, 'err');
			setProgress(null);
		}
	}

	return (
		<form onSubmit={submit} className="space-y-4">
			<div className="flex rounded-xl border border-line p-1">
				{[
					[false, Upload, 'Envoyer un fichier'],
					[true, Link2, 'Lien externe (> 50 Mo)'],
				].map(([v, Icon, label]) => {
					const I = Icon as typeof Upload;
					return (
						<button
							key={String(v)}
							type="button"
							onClick={() => setExterne(v as boolean)}
							className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold ${externe === v ? 'bg-surface-2 text-ink' : 'text-muted'}`}
						>
							<I size={15} /> {label as string}
						</button>
					);
				})}
			</div>

			{externe ? (
				<Field label="Adresse du fichier" hint="Google Drive, OneDrive, site de l'éditeur…">
					<input className="input" type="url" required value={f.external_url} onChange={(e) => set('external_url', e.target.value)} placeholder="https://" />
				</Field>
			) : file ? (
				<div className="flex items-center gap-3 rounded-xl border border-accent/40 bg-accent-soft px-4 py-3">
					<FileBox size={20} className="text-accent-strong" />
					<span className="min-w-0 flex-1">
						<span className="block truncate text-sm font-bold text-ink">{file.name}</span>
						<span className="text-xs text-muted">{formatSize(file.size)}</span>
					</span>
					{progress === null && (
						<button type="button" className="btn-icon" onClick={() => setFile(null)} aria-label="Retirer">
							<X size={16} />
						</button>
					)}
				</div>
			) : (
				<label
					onDragOver={(e) => {
						e.preventDefault();
						setDrag(true);
					}}
					onDragLeave={() => setDrag(false)}
					onDrop={(e) => {
						e.preventDefault();
						setDrag(false);
						pick(e.dataTransfer.files[0]);
					}}
					className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition ${
						drag ? 'border-accent bg-accent-soft' : 'border-line-strong hover:border-accent'
					}`}
				>
					<UploadCloud size={30} className="text-accent" />
					<span className="font-bold text-ink">Glissez le fichier ici ou cliquez</span>
					<span className="text-xs text-muted">Installateur, utilitaire, script, PDF… 50 Mo maximum</span>
					<input type="file" hidden onChange={(e) => pick(e.target.files?.[0])} />
				</label>
			)}

			<div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
				<Field label="Nom">
					<input className="input" required minLength={2} value={f.name} onChange={(e) => set('name', e.target.value)} placeholder="ex. Java 8 Update 151 (32 bits)" />
				</Field>
				<Field label="Version">
					<input className="input" value={f.version} onChange={(e) => set('version', e.target.value)} placeholder="8u151" />
				</Field>
			</div>
			<Field label="À quoi ça sert ?">
				<textarea className="input min-h-20" value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="Ce que fait le fichier, quand l'utiliser, précautions…" />
			</Field>
			<div className="grid gap-4 sm:grid-cols-3">
				<Field label="Type">
					<select className="input" value={f.kind} onChange={(e) => set('kind', e.target.value)}>
						{Object.entries(KINDS).map(([k, v]) => (
							<option key={k} value={k}>
								{v.label}
							</option>
						))}
					</select>
				</Field>
				<Field label="Thème">
					<select className="input" value={f.category} onChange={(e) => set('category', e.target.value)}>
						<option value="">—</option>
						{CATEGORIES.map((c) => (
							<option key={c.slug} value={c.slug}>
								{c.label}
							</option>
						))}
					</select>
				</Field>
				<Field label="Guide lié">
					<select className="input" value={f.guide_id} onChange={(e) => set('guide_id', e.target.value)}>
						<option value="">—</option>
						{guides.map((g) => (
							<option key={g.id} value={g.id}>
								{g.title}
							</option>
						))}
					</select>
				</Field>
			</div>
			<Field label="Étiquettes" hint="Applications concernées, séparées par des virgules : GID, GIR, SIAB…">
				<input className="input" value={f.tags} onChange={(e) => set('tags', e.target.value)} placeholder="GID, Certificat" />
			</Field>
			<div className="grid gap-4 sm:grid-cols-2">
				<Field label="Partagé par">
					<input className="input" value={f.author_name} onChange={(e) => set('author_name', e.target.value)} />
				</Field>
				<Field label="Ville">
					<input className="input" value={f.city} onChange={(e) => set('city', e.target.value)} />
				</Field>
			</div>

			{progress !== null && (
				<div>
					<div className="h-2 overflow-hidden rounded-full bg-surface-2">
						<div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.round(progress * 100)}%` }} />
					</div>
					<p className="mt-1 text-right text-xs font-bold text-muted">{Math.round(progress * 100)} %</p>
				</div>
			)}
			<button className="btn-primary w-full py-3" disabled={progress !== null}>
				{progress !== null ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} Partager
			</button>
		</form>
	);
}

export default function Resources() {
	const [params, setParams] = useSearchParams();
	const [all, setAll] = useState<Resource[] | null>(null);
	const [tab, setTab] = useState<ResourceKind | ''>('');
	const [q, setQ] = useState('');
	const [tag, setTag] = useState('');
	const open = params.get('deposer') === '1';
	const focus = params.get('voir');

	const load = () =>
		supabase
			.from('resources')
			.select('*')
			.order('created_at', { ascending: false })
			.then(({ data }) => setAll((data as Resource[]) ?? []));
	useEffect(() => {
		load();
	}, []);
	useEffect(() => {
		if (focus && all) document.getElementById(`r-${focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}, [focus, all]);

	const list = useMemo(() => {
		const n = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
		const words = n(q).split(/\s+/).filter(Boolean);
		return (all ?? []).filter(
			(r) =>
				(!tab || r.kind === tab) &&
				(!tag || (r.tags ?? []).includes(tag)) &&
				words.every((w) => n(`${r.name} ${r.description} ${r.version ?? ''} ${r.file_name ?? ''} ${(r.tags ?? []).join(' ')}`).includes(w)),
		);
	}, [all, tab, q, tag]);
	const topTags = useMemo(() => {
		const c = new Map<string, number>();
		(all ?? []).filter((r) => !tab || r.kind === tab).forEach((r) => (r.tags ?? []).forEach((t) => c.set(t, (c.get(t) ?? 0) + 1)));
		return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([t]) => t);
	}, [all, tab]);

	const count = (k: ResourceKind) => (all ?? []).filter((r) => r.kind === k).length;
	const totalSize = (all ?? []).reduce((s, r) => s + (r.file_size ?? 0), 0);
	const close = () => setParams({});

	return (
		<>
			<PageHeader
				title="Outils & programmes"
				text="Installateurs, utilitaires, manuels, formulaires et canevas vierges dont on a besoin au poste, prêts à télécharger."
				actions={
					<button className="btn-primary" onClick={() => setParams({ deposer: '1' })}>
						<Upload size={16} /> Déposer un fichier
					</button>
				}
			/>

			<div className="mb-6 flex flex-wrap items-center gap-3">
				<div className="flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1">
					{(['', 'programme', 'outil', 'script', 'document', 'formulaire', 'canevas'] as const).map((k) => {
						const Icon = k ? KINDS[k].icon : FileBox;
						return (
							<button
								key={k || 'tous'}
								onClick={() => setTab(k)}
								className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-bold transition ${tab === k ? 'bg-surface-2 text-ink' : 'text-muted hover:text-ink'}`}
							>
								<Icon size={15} />
								{k ? KINDS[k].plural : 'Tous'}
								<span className="text-xs opacity-60">{k ? count(k) : all?.length ?? 0}</span>
							</button>
						);
					})}
				</div>
				<div className="relative min-w-56 flex-1">
					<Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" />
					<input className="input pl-10" placeholder="Filtrer par nom, version…" value={q} onChange={(e) => setQ(e.target.value)} />
				</div>
				{totalSize > 0 && <span className="text-xs text-faint">{formatSize(totalSize)} stockés sur 1 Go gratuit</span>}
			</div>
			{topTags.length > 0 && (
				<div className="-mt-3 mb-6 flex flex-wrap gap-1.5">
					{topTags.map((t) => (
						<button
							key={t}
							onClick={() => setTag(tag === t ? '' : t)}
							className={`rounded-full border px-2.5 py-1 text-xs font-bold transition ${
								tag === t ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong text-muted hover:border-accent hover:text-ink'
							}`}
						>
							{t}
						</button>
					))}
				</div>
			)}

			{all === null ? (
				<Spinner />
			) : list.length ? (
				<div className="space-y-2.5">
					{list.map((r) => (
						<ResourceRow key={r.id} r={r} onDeleted={load} highlight={r.id === focus} onTag={setTag} />
					))}
				</div>
			) : (
				<Empty
					icon={<UploadCloud size={24} />}
					title={all.length ? 'Rien ne correspond' : 'La boîte à outils est vide'}
					text="Déposez les programmes et utilitaires que vous installez souvent : Java, pilotes, outils de diagnostic, scripts…"
					action={
						<button className="btn-primary" onClick={() => setParams({ deposer: '1' })}>
							<Upload size={16} /> Déposer un fichier
						</button>
					}
				/>
			)}

			<Modal open={open} onClose={close} title="Partager un fichier" wide>
				<UploadForm
					onDone={() => {
						close();
						load();
					}}
				/>
			</Modal>
		</>
	);
}
