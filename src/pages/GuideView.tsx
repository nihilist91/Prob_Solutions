import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Check, Clock, Eye, History, Link2, MapPin, Pencil, Stethoscope, Trash2 } from 'lucide-react';
import { supabase, type Guide, type Resource } from '../lib/supabase';
import { categoryOf, FallbackIcon, LEVELS } from '../lib/categories';
import { formatDate } from '../lib/format';
import { useAuth } from '../lib/auth';
import Markdown, { headingsOf } from '../components/Markdown';
import ResourceRow from '../components/ResourceRow';
import GuideHistory from '../components/GuideHistory';
import { Empty, Spinner, useToast } from '../components/ui';

const levelTone = { facile: 'text-ok', moyen: 'text-amber', 'avancé': 'text-danger' } as const;

export default function GuideView() {
	const { slug } = useParams();
	const [g, setG] = useState<Guide | null | undefined>(undefined);
	const [files, setFiles] = useState<Resource[]>([]);
	const [copied, setCopied] = useState(false);
	const [history, setHistory] = useState(false);
	const [reload, setReload] = useState(0);
	const { isAdmin } = useAuth();
	const toast = useToast();
	const nav = useNavigate();

	useEffect(() => {
		if (!reload) setG(undefined);
		supabase
			.from('guides')
			.select('*')
			.eq('slug', slug!)
			.maybeSingle()
			.then(({ data }) => {
				setG(data as Guide | null);
				if (data) {
					if (!reload) supabase.rpc('increment_guide_views', { guide: data.id }).then(() => {});
					supabase.from('resources').select('*').eq('guide_id', data.id).then(({ data }) => setFiles((data as Resource[]) ?? []));
				}
			});
	}, [slug, reload]);

	if (g === undefined) return <Spinner />;
	if (g === null)
		return <Empty icon={<Stethoscope size={24} />} title="Guide introuvable" text="Il a peut-être été renommé ou supprimé." action={<Link to="/guides" className="btn-primary">Voir les guides</Link>} />;

	const cat = categoryOf(g.category);
	const Icon = cat?.icon ?? FallbackIcon;
	const toc = headingsOf(g.content);

	async function remove() {
		if (!confirm(`Supprimer définitivement le guide « ${g!.title} » ?`)) return;
		const { error } = await supabase.from('guides').delete().eq('id', g!.id);
		if (error) return toast(error.message, 'err');
		toast('Guide supprimé');
		nav('/guides');
	}

	return (
		<div className="rise">
			<Link to={`/guides?categorie=${g.category}`} className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink">
				<ArrowLeft size={16} /> {cat?.label}
			</Link>
			<div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_15rem]">
				<article className="min-w-0">
					<header className="border-b border-line pb-6">
						<div className="flex items-center gap-2 text-sm font-bold text-accent-strong">
							<span className="grid size-8 place-items-center rounded-lg bg-accent-soft">
								<Icon size={16} />
							</span>
							{cat?.label}
						</div>
						<h1 className="mt-4 text-3xl leading-tight font-extrabold tracking-tight text-ink sm:text-4xl">{g.title}</h1>
						{g.summary && <p className="mt-3 text-lg text-muted">{g.summary}</p>}
						<div className="mt-5 flex flex-wrap items-center gap-2">
							{g.level && <span className={`chip ${levelTone[g.level]}`}>{LEVELS[g.level]}</span>}
							{g.duration && (
								<span className="chip">
									<Clock size={13} /> {g.duration}
								</span>
							)}
							{g.concerne.map((c) => (
								<span key={c} className="chip">
									{c}
								</span>
							))}
							{g.codes.map((c) => (
								<Link key={c} to={`/codes#${c}`} className="chip-code">
									{c}
								</Link>
							))}
						</div>
						<div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-faint">
							{(g.author_name || g.city) && (
								<span className="flex items-center gap-1.5">
									<MapPin size={14} /> {[g.author_name, g.city].filter(Boolean).join(' · ')}
								</span>
							)}
							<span>
								Mis à jour le {formatDate(g.updated_at)}
								{g.last_editor && <> par {g.last_editor}</>}
							</span>
							<span className="flex items-center gap-1.5">
								<Eye size={14} /> {g.views + 1} vues
							</span>
							<span className="ml-auto flex gap-1">
								<button
									className="btn-icon"
									title="Copier le lien"
									onClick={() => {
										navigator.clipboard.writeText(location.href);
										setCopied(true);
										setTimeout(() => setCopied(false), 1500);
									}}
								>
									{copied ? <Check size={17} className="text-ok" /> : <Link2 size={17} />}
								</button>
								<button className="btn-icon" title="Historique des modifications" onClick={() => setHistory(true)}>
									<History size={17} />
								</button>
								<Link to={`/guides/${g.slug}/modifier`} className="btn-icon" title="Modifier">
									<Pencil size={17} />
								</Link>
								{isAdmin && (
									<button className="btn-icon hover:text-danger" onClick={remove} title="Supprimer">
										<Trash2 size={17} />
									</button>
								)}
							</span>
						</div>
					</header>

					<div className="pt-6">
						<Markdown source={g.content} />
					</div>

					{files.length > 0 && (
						<section className="mt-10">
							<h2 className="mb-3 text-xl font-extrabold text-ink">Fichiers liés</h2>
							<div className="space-y-2.5">
								{files.map((r) => (
									<ResourceRow key={r.id} r={r} />
								))}
							</div>
						</section>
					)}

					<aside className="card relative mt-12 overflow-hidden p-6">
						<div className="motif pointer-events-none absolute inset-0 opacity-[0.06]" />
						<p className="relative font-extrabold text-ink">Une étape a changé chez vous ?</p>
						<p className="relative mt-1 text-sm text-muted">Corrigez le guide directement : tout le monde en profite.</p>
						<div className="relative mt-4 flex flex-wrap gap-2">
							<Link to={`/guides/${g.slug}/modifier`} className="btn-primary">
								<Pencil size={16} /> Améliorer ce guide
							</Link>
							<Link to="/diagnostic" className="btn-ghost">
								<Stethoscope size={16} /> Ce n'est pas mon cas
							</Link>
						</div>
					</aside>
				</article>

				<GuideHistory guide={g} open={history} onClose={() => setHistory(false)} onRestored={() => setReload((n) => n + 1)} />

				{toc.length > 1 && (
					<nav className="hidden xl:block">
						<div className="sticky top-10">
							<p className="label">Sur cette page</p>
							<ul className="mt-2 space-y-1 border-l border-line">
								{toc.map((h) => (
									<li key={h.id}>
										<a
											href={`#${h.id}`}
											onClick={(e) => {
												e.preventDefault();
												document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth' });
											}}
											className="-ml-px block border-l border-transparent py-1 pl-3 text-sm text-muted hover:border-accent hover:text-ink"
										>
											{h.text}
										</a>
									</li>
								))}
							</ul>
						</div>
					</nav>
				)}
			</div>
		</div>
	);
}
