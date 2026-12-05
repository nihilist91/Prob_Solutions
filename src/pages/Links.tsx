import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { supabase, type LinkItem } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Field, Modal, PageHeader, Spinner, useToast } from '../components/ui';

const vide = { group_name: 'Applications métier', name: '', description: '', url: '', internal: false, sort: 0 };

export default function Links() {
	const [links, setLinks] = useState<LinkItem[] | null>(null);
	const [edit, setEdit] = useState<Partial<LinkItem> | null>(null);
	const { isAdmin } = useAuth();
	const toast = useToast();

	const load = () =>
		supabase
			.from('links')
			.select('*')
			.order('group_name')
			.order('sort')
			.then(({ data }) => setLinks((data as LinkItem[]) ?? []));
	useEffect(() => {
		load();
	}, []);

	const groups = [...new Set((links ?? []).map((l) => l.group_name))];

	async function save(e: React.FormEvent) {
		e.preventDefault();
		const row = {
			group_name: edit!.group_name!.trim(),
			name: edit!.name!.trim(),
			description: edit!.description?.trim() ?? '',
			url: edit!.url?.trim() || null,
			internal: Boolean(edit!.internal),
		};
		const { error } = edit!.id ? await supabase.from('links').update(row).eq('id', edit!.id) : await supabase.from('links').insert(row);
		if (error) return toast(error.message, 'err');
		toast('Lien enregistré');
		setEdit(null);
		load();
	}

	async function remove(l: LinkItem) {
		if (!confirm(`Supprimer le lien « ${l.name} » ?`)) return;
		const { error } = await supabase.from('links').delete().eq('id', l.id);
		if (error) return toast(error.message, 'err');
		load();
	}

	return (
		<>
			<PageHeader
				title="Liens utiles"
				text="Toutes les applications du poste au même endroit. Les liens « réseau interne » ne s'ouvrent que depuis un PC du poste."
				actions={
					<button className="btn-primary" onClick={() => setEdit(vide)}>
						<Plus size={16} /> Ajouter un lien
					</button>
				}
			/>
			{links === null ? (
				<Spinner />
			) : (
				<div className="space-y-10">
					{groups.map((g) => (
						<section key={g}>
							<h2 className="label mb-3">{g}</h2>
							<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
								{links
									.filter((l) => l.group_name === g)
									.map((l) => (
										<div key={l.id} className={`card group relative flex items-center gap-3 p-4 transition ${l.url ? 'hover:border-accent/60' : 'border-dashed opacity-70'}`}>
											<span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-sm font-extrabold text-accent-strong">
												{l.name.replace(/[^A-Za-zÀ-ÿ0-9 ]/g, ' ').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}
											</span>
											<span className="min-w-0 flex-1">
												{l.url ? (
													<a href={l.url} target="_blank" rel="noopener" className="block truncate font-bold text-ink after:absolute after:inset-0">
														{l.name}
													</a>
												) : (
													<span className="block truncate font-bold text-ink">{l.name}</span>
												)}
												<span className="block truncate text-xs text-muted">{l.url ? l.description : 'Adresse à compléter'}</span>
											</span>
											{l.internal && <span className="absolute top-2 right-3 text-[10px] font-extrabold tracking-wide text-amber uppercase group-hover:hidden">réseau interne</span>}
											<span className="relative z-10 hidden gap-0.5 group-hover:flex">
												<button className="btn-icon size-8" title="Modifier" onClick={() => setEdit(l)}>
													<Pencil size={15} />
												</button>
												{isAdmin && (
													<button className="btn-icon size-8 hover:text-danger" title="Supprimer" onClick={() => remove(l)}>
														<Trash2 size={15} />
													</button>
												)}
											</span>
											{l.url && <ExternalLink size={15} className="shrink-0 text-faint group-hover:hidden" />}
										</div>
									))}
							</div>
						</section>
					))}
				</div>
			)}

			<Modal open={Boolean(edit)} onClose={() => setEdit(null)} title={edit?.id ? 'Modifier le lien' : 'Ajouter un lien'}>
				{edit && (
					<form onSubmit={save} className="space-y-4">
						<Field label="Nom">
							<input className="input" required value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
						</Field>
						<Field label="Adresse">
							<input className="input" type="url" value={edit.url ?? ''} onChange={(e) => setEdit({ ...edit, url: e.target.value })} placeholder="https://" />
						</Field>
						<Field label="Description">
							<input className="input" value={edit.description ?? ''} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
						</Field>
						<Field label="Groupe">
							<input className="input" list="groupes" required value={edit.group_name ?? ''} onChange={(e) => setEdit({ ...edit, group_name: e.target.value })} />
							<datalist id="groupes">
								{groups.map((g) => (
									<option key={g} value={g} />
								))}
							</datalist>
						</Field>
						<label className="flex items-center gap-2 text-sm font-semibold text-body">
							<input type="checkbox" className="size-4 accent-[var(--color-accent)]" checked={Boolean(edit.internal)} onChange={(e) => setEdit({ ...edit, internal: e.target.checked })} />
							Accessible uniquement depuis le réseau interne
						</label>
						<button className="btn-primary w-full">Enregistrer</button>
					</form>
				)}
			</Modal>
		</>
	);
}
