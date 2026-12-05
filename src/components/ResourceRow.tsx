import { useState } from 'react';
import { AppWindow, ClipboardList, Download, ExternalLink, FileSpreadsheet, FileText, Loader2, MapPin, ScrollText, Trash2, Wrench } from 'lucide-react';
import { downloadResource, supabase, type Resource, type ResourceKind } from '../lib/supabase';
import { formatSize, timeAgo } from '../lib/format';
import { useAuth } from '../lib/auth';
import { useToast } from './ui';

export const KINDS: Record<ResourceKind, { label: string; plural: string; icon: typeof AppWindow; tone: string }> = {
	programme: { label: 'Programme', plural: 'Programmes', icon: AppWindow, tone: 'bg-accent-soft text-accent-strong' },
	outil: { label: 'Outil', plural: 'Outils', icon: Wrench, tone: 'bg-amber-soft text-amber' },
	script: { label: 'Script', plural: 'Scripts', icon: ScrollText, tone: 'bg-accent-soft text-accent' },
	document: { label: 'Document', plural: 'Documents', icon: FileText, tone: 'bg-surface-2 text-body' },
	canevas: { label: 'Canevas', plural: 'Canevas', icon: FileSpreadsheet, tone: 'bg-ok/10 text-ok' },
	formulaire: { label: 'Formulaire', plural: 'Formulaires', icon: ClipboardList, tone: 'bg-amber-soft text-amber' },
};

const ext = (name?: string | null) => name?.split('.').pop()?.toUpperCase().slice(0, 4);

export default function ResourceRow({
	r,
	onDeleted,
	highlight,
	onTag,
}: {
	r: Resource;
	onDeleted?: () => void;
	highlight?: boolean;
	onTag?: (tag: string) => void;
}) {
	const { isAdmin } = useAuth();
	const toast = useToast();
	const [busy, setBusy] = useState(false);
	const k = KINDS[r.kind];
	const Icon = k.icon;

	async function download() {
		setBusy(true);
		try {
			await downloadResource(r);
		} catch (e) {
			toast((e as Error).message, 'err');
		}
		setBusy(false);
	}

	async function remove() {
		if (!confirm(`Supprimer « ${r.name} » ? Le fichier sera effacé définitivement.`)) return;
		if (r.file_path) await supabase.storage.from('fichiers').remove([r.file_path]);
		const { error } = await supabase.from('resources').delete().eq('id', r.id);
		if (error) return toast(error.message, 'err');
		toast('Supprimé');
		onDeleted?.();
	}

	return (
		<div
			id={`r-${r.id}`}
			className={`card flex flex-wrap items-center gap-4 p-4 transition sm:flex-nowrap ${highlight ? 'border-accent ring-4 ring-accent-soft' : 'hover:border-line-strong'}`}
		>
			<div className={`relative grid size-12 shrink-0 place-items-center rounded-xl ${k.tone}`}>
				<Icon size={22} />
				{ext(r.file_name) && (
					<span className="absolute -right-1.5 -bottom-1.5 rounded-md bg-bg px-1 font-mono text-[9px] font-bold text-muted ring-1 ring-line">
						{ext(r.file_name)}
					</span>
				)}
			</div>
			<div className="min-w-0 flex-1">
				<div className="flex flex-wrap items-center gap-2">
					<span className="font-extrabold text-ink">{r.name}</span>
					{r.version && <span className="chip py-0.5">v{r.version}</span>}
					{(r.tags ?? []).slice(0, 4).map((t) =>
						onTag ? (
							<button key={t} type="button" onClick={() => onTag(t)} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold text-muted hover:text-accent-strong">
								{t}
							</button>
						) : (
							<span key={t} className="rounded-md bg-surface-2 px-1.5 py-0.5 text-[11px] font-bold text-muted">
								{t}
							</span>
						),
					)}
				</div>
				{r.description && <p className="mt-0.5 line-clamp-2 text-sm text-muted">{r.description}</p>}
				<div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-faint">
					<span>{k.label}</span>
					{r.file_size ? <span>{formatSize(r.file_size)}</span> : r.external_url && <span>Lien externe</span>}
					<span>
						{r.downloads} téléchargement{r.downloads > 1 ? 's' : ''}
					</span>
					{(r.author_name || r.city) && (
						<span className="flex items-center gap-1">
							<MapPin size={12} />
							{[r.author_name, r.city].filter(Boolean).join(' · ')}
						</span>
					)}
					<span>{timeAgo(r.created_at)}</span>
				</div>
			</div>
			<div className="flex items-center gap-1.5">
				{isAdmin && (
					<button className="btn-icon hover:text-danger" onClick={remove} title="Supprimer">
						<Trash2 size={17} />
					</button>
				)}
				<button className="btn-primary" onClick={download} disabled={busy}>
					{busy ? <Loader2 size={16} className="animate-spin" /> : r.file_path ? <Download size={16} /> : <ExternalLink size={16} />}
					{r.file_path ? 'Télécharger' : 'Ouvrir'}
				</button>
			</div>
		</div>
	);
}
