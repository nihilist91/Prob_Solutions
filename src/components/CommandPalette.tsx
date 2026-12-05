import { useEffect, useState } from 'react';
import { Command } from 'cmdk';
import { useNavigate } from 'react-router';
import { BookOpen, ExternalLink, FileBox, Hash, Home, Link2, Loader2, PenSquare, Search, Stethoscope, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';

type Hit = { kind: 'guide' | 'ressource' | 'lien'; id: string; title: string; subtitle: string; ref: string };

/** Ouvre la palette depuis n'importe où : openSearch('texte') */
export const openSearch = (q = '') => window.dispatchEvent(new CustomEvent('ri-search', { detail: q }));

export default function CommandPalette() {
	const [open, setOpen] = useState(false);
	const [q, setQ] = useState('');
	const [hits, setHits] = useState<Hit[]>([]);
	const [loading, setLoading] = useState(false);
	const nav = useNavigate();

	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
				e.preventDefault();
				setOpen((o) => !o);
			}
		};
		const onOpen = (e: Event) => {
			setQ((e as CustomEvent<string>).detail ?? '');
			setOpen(true);
		};
		document.addEventListener('keydown', onKey);
		window.addEventListener('ri-search', onOpen);
		return () => {
			document.removeEventListener('keydown', onKey);
			window.removeEventListener('ri-search', onOpen);
		};
	}, []);

	useEffect(() => {
		const term = q.trim();
		if (term.length < 2) return setHits([]);
		setLoading(true);
		const t = setTimeout(async () => {
			const { data } = await supabase.rpc('search_all', { q: term });
			setHits((data as Hit[]) ?? []);
			setLoading(false);
		}, 180);
		return () => clearTimeout(t);
	}, [q]);

	if (!open) return null;
	const go = (to: string) => {
		setOpen(false);
		setQ('');
		nav(to);
	};
	const guides = hits.filter((h) => h.kind === 'guide');
	const fichiers = hits.filter((h) => h.kind === 'ressource');
	const liens = hits.filter((h) => h.kind === 'lien');
	const item = 'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm data-[selected=true]:bg-surface-2';

	return (
		<div className="fixed inset-0 z-[65] bg-black/60 p-4 pt-[12vh] backdrop-blur-sm" onMouseDown={() => setOpen(false)}>
			<Command
				label="Recherche"
				shouldFilter={false}
				className="rise card mx-auto max-w-2xl overflow-hidden bg-panel shadow-2xl"
				onMouseDown={(e) => e.stopPropagation()}
				onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
			>
				<div className="flex items-center gap-3 border-b border-line px-4">
					{loading ? <Loader2 size={18} className="animate-spin text-muted" /> : <Search size={18} className="text-muted" />}
					<Command.Input
						autoFocus
						value={q}
						onValueChange={setQ}
						placeholder="Message d'erreur, code, programme, application…"
						className="h-14 flex-1 bg-transparent text-base text-ink outline-none placeholder:text-faint focus-visible:outline-none"
					/>
					<kbd className="rounded-md border border-line-strong px-1.5 py-0.5 font-mono text-[11px] text-muted">Échap</kbd>
				</div>
				<Command.List className="max-h-[60vh] overflow-y-auto p-2">
					{q.trim().length >= 2 && !loading && hits.length === 0 && (
						<div className="px-3 py-8 text-center text-sm text-muted">
							Rien trouvé pour « {q} ».
							<button className="btn-primary mx-auto mt-3" onClick={() => go(`/guides/nouveau?titre=${encodeURIComponent(q)}`)}>
								<PenSquare size={16} /> Écrire ce guide
							</button>
						</div>
					)}
					{guides.length > 0 && (
						<Command.Group heading="Guides" className="text-xs font-bold text-faint [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
							{guides.map((h) => (
								<Command.Item key={h.id} value={h.id} onSelect={() => go(`/guides/${h.ref}`)} className={item}>
									<BookOpen size={18} className="shrink-0 text-accent" />
									<span className="min-w-0">
										<span className="block truncate font-semibold text-ink">{h.title}</span>
										<span className="block truncate text-xs text-muted">{h.subtitle}</span>
									</span>
								</Command.Item>
							))}
						</Command.Group>
					)}
					{fichiers.length > 0 && (
						<Command.Group heading="Outils & programmes" className="text-xs font-bold text-faint [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
							{fichiers.map((h) => (
								<Command.Item key={h.id} value={h.id} onSelect={() => go(`/outils?voir=${h.id}`)} className={item}>
									<FileBox size={18} className="shrink-0 text-amber" />
									<span className="min-w-0">
										<span className="block truncate font-semibold text-ink">{h.title}</span>
										<span className="block truncate text-xs text-muted">{h.subtitle}</span>
									</span>
								</Command.Item>
							))}
						</Command.Group>
					)}
					{liens.length > 0 && (
						<Command.Group heading="Liens" className="text-xs font-bold text-faint [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
							{liens.map((h) => (
								<Command.Item
									key={h.id}
									value={h.id}
									onSelect={() => (h.ref ? window.open(h.ref, '_blank', 'noopener') : go('/liens'))}
									className={item}
								>
									<ExternalLink size={18} className="shrink-0 text-muted" />
									<span className="truncate font-semibold text-ink">{h.title}</span>
								</Command.Item>
							))}
						</Command.Group>
					)}
					{q.trim().length < 2 && (
						<Command.Group heading="Aller à" className="text-xs font-bold text-faint [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2">
							{[
								{ to: '/', label: 'Accueil', icon: Home },
								{ to: '/guides', label: 'Tous les guides', icon: BookOpen },
								{ to: '/outils', label: 'Outils & programmes', icon: FileBox },
								{ to: '/codes', label: "Codes d'erreur", icon: Hash },
								{ to: '/diagnostic', label: 'Diagnostic express', icon: Stethoscope },
								{ to: '/liens', label: 'Liens utiles', icon: Link2 },
								{ to: '/guides/nouveau', label: 'Écrire un guide', icon: PenSquare },
								{ to: '/outils?deposer=1', label: 'Déposer un fichier', icon: Upload },
							].map(({ to, label, icon: Icon }) => (
								<Command.Item key={to} value={to} onSelect={() => go(to)} className={item}>
									<Icon size={18} className="text-muted" />
									<span className="font-semibold text-ink">{label}</span>
								</Command.Item>
							))}
						</Command.Group>
					)}
				</Command.List>
			</Command>
		</div>
	);
}
