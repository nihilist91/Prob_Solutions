import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { ArchiveRestore, BookOpen, PenSquare, Search, Trash2 } from 'lucide-react';
import { supabase, GUIDE_LIST_COLUMNS, type Guide, type GuideVersion } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { formatDate } from '../lib/format';
import { CATEGORIES } from '../lib/categories';
import GuideCard from '../components/GuideCard';
import { Empty, PageHeader, Spinner, useToast } from '../components/ui';

/** Guides supprimés (admin) : restaurables depuis leur dernière version. */
function Corbeille({ existing, onRestored }: { existing: Set<string>; onRestored: () => void }) {
	const [open, setOpen] = useState(false);
	const [items, setItems] = useState<GuideVersion[] | null>(null);
	const toast = useToast();
	useEffect(() => {
		if (!open) return;
		supabase
			.from('guide_versions')
			.select('id,guide_id,slug,title,action,replaced_at,data')
			.eq('action', 'DELETE')
			.order('replaced_at', { ascending: false })
			.then(({ data }) => setItems(((data as GuideVersion[]) ?? []).filter((v) => !existing.has(v.guide_id))));
	}, [open, existing]);
	async function restore(v: GuideVersion) {
		const { data, error } = await supabase.rpc('restore_deleted_guide', { version_id: v.id });
		if (error) return toast(error.message, 'err');
		toast(`« ${v.title} » restauré`);
		setItems((l) => l?.filter((x) => x.id !== v.id) ?? null);
		onRestored();
		return data;
	}
	return (
		<section className="mt-12">
			<button className="flex items-center gap-2 text-sm font-bold text-muted hover:text-ink" onClick={() => setOpen((o) => !o)}>
				<Trash2 size={15} /> Guides supprimés {open ? '▾' : '▸'}
			</button>
			{open &&
				(items === null ? (
					<Spinner />
				) : items.length === 0 ? (
					<p className="mt-3 text-sm text-faint">Aucun guide supprimé.</p>
				) : (
					<ul className="card mt-3 divide-y divide-line">
						{items.map((v) => (
							<li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
								<span className="min-w-0 flex-1">
									<span className="block truncate font-bold text-ink">{v.title}</span>
									<span className="text-xs text-faint">Supprimé le {formatDate(v.replaced_at)}</span>
								</span>
								<button className="btn-ghost px-3 py-1.5" onClick={() => restore(v)}>
									<ArchiveRestore size={15} /> Restaurer
								</button>
							</li>
						))}
					</ul>
				))}
		</section>
	);
}

export default function Guides() {
	const { isAdmin } = useAuth();
	const [params, setParams] = useSearchParams();
	const cat = params.get('categorie') ?? '';
	const [all, setAll] = useState<Guide[] | null>(null);
	const [q, setQ] = useState('');
	const [tri, setTri] = useState<'recents' | 'populaires'>('recents');

	const load = () =>
		supabase
			.from('guides')
			.select(GUIDE_LIST_COLUMNS)
			.order('updated_at', { ascending: false })
			.then(({ data }) => setAll((data as Guide[]) ?? []));
	useEffect(() => {
		load();
	}, []);
	const existing = useMemo(() => new Set((all ?? []).map((g) => g.id)), [all]);

	const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
	const list = useMemo(() => {
		let l = (all ?? []).filter((g) => !cat || g.category === cat);
		if (q.trim()) {
			const words = norm(q).split(/\s+/);
			l = l.filter((g) => {
				const hay = norm(`${g.title} ${g.summary} ${g.codes.join(' ')} ${g.city ?? ''}`);
				return words.every((w) => hay.includes(w));
			});
		}
		return tri === 'populaires' ? [...l].sort((a, b) => b.views - a.views) : l;
	}, [all, cat, q, tri]);

	const count = (slug: string) => (all ?? []).filter((g) => g.category === slug).length;
	const pill = (active: boolean) =>
		`shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
			active ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong text-body hover:border-accent'
		}`;

	return (
		<>
			<PageHeader
				title="Guides"
				text="Chaque guide est une solution trouvée par un collègue. Filtrez par thème ou cherchez dans les titres et les codes."
				actions={
					<Link to={`/guides/nouveau${cat ? `?categorie=${cat}` : ''}`} className="btn-primary">
						<PenSquare size={16} /> Écrire un guide
					</Link>
				}
			/>
			<div className="mb-4 flex gap-2 overflow-x-auto pb-1">
				<button className={pill(!cat)} onClick={() => setParams({})}>
					Tous <span className="opacity-60">{all?.length ?? ''}</span>
				</button>
				{CATEGORIES.map((c) => (
					<button key={c.slug} className={pill(cat === c.slug)} onClick={() => setParams({ categorie: c.slug })}>
						{c.label} <span className="opacity-60">{count(c.slug)}</span>
					</button>
				))}
			</div>
			<div className="mb-6 flex flex-wrap gap-3">
				<div className="relative min-w-60 flex-1">
					<Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-faint" />
					<input className="input pl-10" placeholder="Filtrer les guides…" value={q} onChange={(e) => setQ(e.target.value)} />
				</div>
				<select className="input w-auto" value={tri} onChange={(e) => setTri(e.target.value as typeof tri)}>
					<option value="recents">Plus récents</option>
					<option value="populaires">Plus consultés</option>
				</select>
			</div>
			{all === null ? (
				<Spinner />
			) : list.length ? (
				<div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
					{list.map((g) => (
						<GuideCard key={g.id} g={g} />
					))}
				</div>
			) : (
				<Empty
					icon={<BookOpen size={24} />}
					title="Aucun guide ici pour l'instant"
					text="Vous avez déjà réglé ce genre de problème ? Écrivez le premier guide de ce thème."
					action={
						<Link to={`/guides/nouveau${cat ? `?categorie=${cat}` : ''}`} className="btn-primary">
							<PenSquare size={16} /> Écrire un guide
						</Link>
					}
				/>
			)}
			{isAdmin && all && <Corbeille existing={existing} onRestored={load} />}
		</>
	);
}
