import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ArrowRight, BookOpen, ExternalLink, FileBox, Hash, Link2, PenSquare, Search, Stethoscope, Upload } from 'lucide-react';
import { supabase, GUIDE_LIST_COLUMNS, type Guide, type LinkItem, type Resource } from '../lib/supabase';
import { CATEGORIES } from '../lib/categories';
import { getIdentity } from '../lib/identity';
import { openSearch } from '../components/CommandPalette';
import GuideCard from '../components/GuideCard';
import ResourceRow from '../components/ResourceRow';
import { Spinner } from '../components/ui';

type Stats = { guides: number; fichiers: number; codes: number; villes: number };

function salutation() {
	const h = new Date().getHours();
	return h < 5 || h >= 18 ? 'Bonsoir' : 'Bonjour';
}

export default function Home() {
	const [guides, setGuides] = useState<Guide[] | null>(null);
	const [files, setFiles] = useState<Resource[]>([]);
	const [links, setLinks] = useState<LinkItem[]>([]);
	const [counts, setCounts] = useState<Record<string, number>>({});
	const [stats, setStats] = useState<Stats>({ guides: 0, fichiers: 0, codes: 0, villes: 0 });
	const nav = useNavigate();
	const who = getIdentity();

	useEffect(() => {
		(async () => {
			const [g, all, r, rc, l] = await Promise.all([
				supabase.from('guides').select(GUIDE_LIST_COLUMNS).order('updated_at', { ascending: false }).limit(6),
				supabase.from('guides').select('category,codes,city'),
				supabase.from('resources').select('*').order('created_at', { ascending: false }).limit(3),
				supabase.from('resources').select('id,city', { count: 'exact' }),
				supabase.from('links').select('*').not('url', 'is', null).order('sort').limit(6),
			]);
			setGuides((g.data as Guide[]) ?? []);
			setFiles((r.data as Resource[]) ?? []);
			setLinks((l.data as LinkItem[]) ?? []);
			const rows = (all.data ?? []) as Pick<Guide, 'category' | 'codes' | 'city'>[];
			const c: Record<string, number> = {};
			rows.forEach((x) => (c[x.category] = (c[x.category] ?? 0) + 1));
			setCounts(c);
			const villes = new Set([...rows.map((x) => x.city), ...((rc.data ?? []) as { city: string | null }[]).map((x) => x.city)].filter(Boolean));
			setStats({
				guides: rows.length,
				fichiers: rc.count ?? 0,
				codes: new Set(rows.flatMap((x) => x.codes)).size,
				villes: villes.size,
			});
		})();
	}, []);

	return (
		<div className="space-y-14">
			{/* Hero */}
			<section className="rise relative overflow-hidden rounded-[28px] border border-line bg-panel px-6 py-12 sm:px-12 sm:py-16">
				<div className="motif pointer-events-none absolute inset-0 opacity-[0.10] [mask-image:radial-gradient(ellipse_80%_90%_at_80%_0%,#000_20%,transparent_70%)]" />
				<div className="pointer-events-none absolute -top-24 right-0 size-96 rounded-full bg-accent/15 blur-3xl" />
				<div className="relative max-w-2xl">
					<p className="text-sm font-bold text-accent-strong">
						{salutation()}
						{who?.pseudo ? ` ${who.pseudo}` : ''} 👋
					</p>
					<h1 className="mt-3 text-4xl leading-[1.05] font-extrabold tracking-tight text-ink sm:text-5xl">
						Quel problème on règle <span className="bg-gradient-to-r from-accent to-amber bg-clip-text text-transparent">aujourd'hui</span> ?
					</h1>
					<button
						onClick={() => openSearch()}
						className="mt-8 flex w-full items-center gap-3 rounded-2xl border border-line-strong bg-bg px-5 py-4 text-left shadow-[var(--shadow-glow)] transition hover:border-accent"
					>
						<Search size={20} className="text-muted" />
						<span className="flex-1 text-faint">Message d'erreur, code, programme…</span>
						<kbd className="hidden rounded-md border border-line-strong px-2 py-0.5 font-mono text-xs text-muted sm:block">Ctrl K</kbd>
					</button>
					<div className="mt-5 flex flex-wrap gap-2">
						<Link to="/guides/nouveau" className="btn-primary">
							<PenSquare size={16} /> Écrire un guide
						</Link>
						<Link to="/outils?deposer=1" className="btn-ghost">
							<Upload size={16} /> Déposer un fichier
						</Link>
						<Link to="/diagnostic" className="btn-ghost">
							<Stethoscope size={16} /> Diagnostic express
						</Link>
					</div>
				</div>
			</section>

			{/* Chiffres */}
			<section className="grid grid-cols-2 gap-3 md:grid-cols-4">
				{[
					{ n: stats.guides, l: 'guides', icon: BookOpen, to: '/guides' },
					{ n: stats.fichiers, l: 'outils & programmes', icon: FileBox, to: '/outils' },
					{ n: stats.codes, l: "codes d'erreur", icon: Hash, to: '/codes' },
					{ n: stats.villes, l: 'villes contributrices', icon: Link2, to: '/guides' },
				].map(({ n, l, icon: Icon, to }) => (
					<Link key={l} to={to} className="card group flex items-center gap-4 p-5 transition hover:border-accent/60">
						<span className="grid size-11 place-items-center rounded-xl bg-accent-soft text-accent-strong">
							<Icon size={20} />
						</span>
						<span>
							<span className="block text-3xl leading-none font-extrabold tracking-tight text-ink">{n}</span>
							<span className="text-xs font-semibold text-muted">{l}</span>
						</span>
					</Link>
				))}
			</section>

			{/* Catégories */}
			<section>
				<h2 className="mb-4 text-xl font-extrabold text-ink">Parcourir par thème</h2>
				<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
					{CATEGORIES.map(({ slug, label, description, icon: Icon }) => {
						const n = counts[slug] ?? 0;
						return (
							<Link
								key={slug}
								to={n ? `/guides?categorie=${slug}` : `/guides/nouveau?categorie=${slug}`}
								className="card group flex gap-4 p-5 transition hover:-translate-y-0.5 hover:border-accent/60"
							>
								<span className={`grid size-11 shrink-0 place-items-center rounded-xl ${n ? 'bg-accent-soft text-accent-strong' : 'bg-surface-2 text-muted'}`}>
									<Icon size={20} />
								</span>
								<span className="min-w-0">
									<span className="block font-extrabold text-ink">{label}</span>
									<span className="mt-0.5 block text-sm text-muted">{description}</span>
									<span className={`mt-2 block text-xs font-bold ${n ? 'text-accent-strong' : 'text-amber'}`}>
										{n ? `${n} guide${n > 1 ? 's' : ''} →` : 'Soyez le premier à écrire →'}
									</span>
								</span>
							</Link>
						);
					})}
				</div>
			</section>

			{/* Derniers guides */}
			<section>
				<div className="mb-4 flex items-baseline justify-between">
					<h2 className="text-xl font-extrabold text-ink">Derniers guides</h2>
					<Link to="/guides" className="flex items-center gap-1 text-sm font-bold text-accent-strong">
						Tous les guides <ArrowRight size={15} />
					</Link>
				</div>
				{guides === null ? (
					<Spinner />
				) : (
					<div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
						{guides.map((g) => (
							<GuideCard key={g.id} g={g} />
						))}
						<button
							onClick={() => nav('/guides/nouveau')}
							className="flex min-h-44 flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-line-strong p-5 text-muted transition hover:border-accent hover:text-accent-strong"
						>
							<PenSquare size={22} />
							<span className="font-bold">Partager une solution</span>
							<span className="text-xs">3 minutes, une demi-journée gagnée pour un collègue</span>
						</button>
					</div>
				)}
			</section>

			{/* Derniers fichiers + liens */}
			<section className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
				<div>
					<div className="mb-4 flex items-baseline justify-between">
						<h2 className="text-xl font-extrabold text-ink">Derniers fichiers</h2>
						<Link to="/outils" className="flex items-center gap-1 text-sm font-bold text-accent-strong">
							Outils & programmes <ArrowRight size={15} />
						</Link>
					</div>
					{files.length ? (
						<div className="space-y-2.5">
							{files.map((r) => (
								<ResourceRow key={r.id} r={r} />
							))}
						</div>
					) : (
						<Link
							to="/outils?deposer=1"
							className="flex flex-col items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-dashed border-line-strong p-8 text-center text-muted transition hover:border-accent hover:text-accent-strong"
						>
							<Upload size={22} />
							<span className="font-bold">Déposez le premier programme</span>
							<span className="text-xs">Installateurs, utilitaires, scripts, documents… jusqu'à 50 Mo</span>
						</Link>
					)}
				</div>
				<div>
					<div className="mb-4 flex items-baseline justify-between">
						<h2 className="text-xl font-extrabold text-ink">Liens rapides</h2>
						<Link to="/liens" className="flex items-center gap-1 text-sm font-bold text-accent-strong">
							Tous <ArrowRight size={15} />
						</Link>
					</div>
					<div className="card divide-y divide-line">
						{links.map((l) => (
							<a key={l.id} href={l.url!} target="_blank" rel="noopener" className="flex items-center gap-3 px-4 py-3 transition hover:bg-surface-2">
								<span className="grid size-9 place-items-center rounded-lg bg-accent-soft text-xs font-extrabold text-accent-strong">
									{l.name.slice(0, 2).toUpperCase()}
								</span>
								<span className="min-w-0 flex-1">
									<span className="block truncate text-sm font-bold text-ink">{l.name}</span>
									<span className="block truncate text-xs text-muted">{l.description}</span>
								</span>
								<ExternalLink size={15} className="text-faint" />
							</a>
						))}
					</div>
				</div>
			</section>
		</div>
	);
}
