import { useEffect, useState } from 'react';
import { ArrowLeft, History, Loader2, RotateCcw } from 'lucide-react';
import { supabase, type Guide, type GuideVersion } from '../lib/supabase';
import { formatDate, timeAgo } from '../lib/format';
import { getIdentity } from '../lib/identity';
import Markdown from './Markdown';
import { Modal, Spinner, useToast } from './ui';

const timeFmt = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
const when = (iso: string) => `${formatDate(iso)} à ${timeFmt.format(new Date(iso))}`;

/** Résumé de ce qui diffère entre une version et la suivante. */
function changes(a: Guide, b: Guide) {
	const out: string[] = [];
	if (a.title !== b.title) out.push('titre');
	if (a.summary !== b.summary) out.push('résumé');
	if (a.content !== b.content) {
		const d = b.content.length - a.content.length;
		out.push(`contenu (${d >= 0 ? '+' : ''}${d} car.)`);
	}
	if (a.category !== b.category) out.push('thème');
	if (a.codes.join() !== b.codes.join()) out.push('codes');
	if (a.level !== b.level || a.duration !== b.duration || a.concerne.join() !== b.concerne.join()) out.push('infos');
	return out;
}

export default function GuideHistory({
	guide,
	open,
	onClose,
	onRestored,
}: {
	guide: Guide;
	open: boolean;
	onClose: () => void;
	onRestored: () => void;
}) {
	const [versions, setVersions] = useState<GuideVersion[] | null>(null);
	const [view, setView] = useState<GuideVersion | null>(null);
	const [busy, setBusy] = useState(false);
	const toast = useToast();

	useEffect(() => {
		if (!open) return;
		setView(null);
		setVersions(null);
		supabase
			.from('guide_versions')
			.select('*')
			.eq('guide_id', guide.id)
			.eq('action', 'UPDATE')
			.order('replaced_at', { ascending: false })
			.limit(50)
			.then(({ data }) => setVersions((data as GuideVersion[]) ?? []));
	}, [open, guide.id]);

	async function restore(v: GuideVersion) {
		if (!confirm(`Remettre le guide tel qu'il était le ${when(v.data.updated_at)} ? La version actuelle restera dans l'historique.`)) return;
		setBusy(true);
		const who = getIdentity();
		const d = v.data;
		const { error } = await supabase
			.from('guides')
			.update({
				title: d.title,
				summary: d.summary,
				category: d.category,
				codes: d.codes,
				level: d.level,
				duration: d.duration,
				concerne: d.concerne,
				content: d.content,
				author_name: d.author_name,
				city: d.city,
				last_editor: who ? `${[who.pseudo, who.ville].filter(Boolean).join(' · ')} (restauration)` : 'restauration',
			})
			.eq('id', guide.id);
		setBusy(false);
		if (error) return toast(error.message, 'err');
		toast('Version restaurée');
		onClose();
		onRestored();
	}

	// Chaque ligne = un état passé du guide ; « suivant » = l'état qui l'a remplacé
	const next = (i: number) => (i === 0 ? guide : versions![i - 1].data);

	return (
		<Modal open={open} onClose={onClose} title={view ? 'Version du ' + when(view.data.updated_at) : 'Historique du guide'} wide>
			{view ? (
				<div>
					<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
						<button className="btn-ghost" onClick={() => setView(null)}>
							<ArrowLeft size={16} /> Retour
						</button>
						<button className="btn-primary" disabled={busy} onClick={() => restore(view)}>
							{busy ? <Loader2 size={16} className="animate-spin" /> : <RotateCcw size={16} />} Restaurer cette version
						</button>
					</div>
					<div className="max-h-[60vh] overflow-y-auto rounded-xl border border-line p-5">
						<h3 className="mb-1 text-xl font-extrabold text-ink">{view.data.title}</h3>
						{view.data.summary && <p className="mb-4 text-muted">{view.data.summary}</p>}
						<Markdown source={view.data.content} />
					</div>
				</div>
			) : versions === null ? (
				<Spinner />
			) : (
				<div>
					<div className="mb-3 flex items-center gap-3 rounded-xl bg-accent-soft px-4 py-3 text-sm">
						<History size={18} className="shrink-0 text-accent-strong" />
						<span>
							<strong className="text-ink">Version actuelle</strong> · {when(guide.updated_at)}
							{guide.last_editor && <> · {guide.last_editor}</>}
						</span>
					</div>
					{versions.length === 0 ? (
						<p className="py-8 text-center text-sm text-muted">Ce guide n'a jamais été modifié depuis sa publication.</p>
					) : (
						<ul className="max-h-[55vh] divide-y divide-line overflow-y-auto rounded-xl border border-line">
							{versions.map((v, i) => {
								const diff = changes(v.data, next(i));
								return (
									<li key={v.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
										<span className="min-w-0 flex-1">
											<span className="block text-sm font-bold text-ink">
												{when(v.data.updated_at)}
												<span className="ml-2 font-normal text-faint">{timeAgo(v.data.updated_at)}</span>
											</span>
											<span className="block truncate text-xs text-muted">
												{v.data.last_editor ?? v.data.author_name ?? 'auteur inconnu'}
												{diff.length > 0 && <> · modifié ensuite : {diff.join(', ')}</>}
											</span>
										</span>
										<button className="btn-ghost px-3 py-1.5" onClick={() => setView(v)}>
											Voir
										</button>
										<button className="btn-ghost px-3 py-1.5" disabled={busy} onClick={() => restore(v)} title="Restaurer cette version">
											<RotateCcw size={15} />
										</button>
									</li>
								);
							})}
						</ul>
					)}
				</div>
			)}
		</Modal>
	);
}
