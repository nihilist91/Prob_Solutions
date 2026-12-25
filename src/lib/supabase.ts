import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL =
	import.meta.env.VITE_SUPABASE_URL ?? 'https://kyyxrslgvantwkyzouej.supabase.co';
export const SUPABASE_KEY =
	import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_HNr-LphdnLLRghApue9HYw_S-TtU6_w';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
	auth: { persistSession: true, autoRefreshToken: true },
});

export type Guide = {
	id: string;
	slug: string;
	title: string;
	summary: string;
	category: CategorySlug;
	codes: string[];
	level: 'facile' | 'moyen' | 'avancé' | null;
	duration: string | null;
	concerne: string[];
	content: string;
	author_name: string | null;
	city: string | null;
	last_editor: string | null;
	views: number;
	created_at: string;
	updated_at: string;
};

export type GuideVersion = {
	id: number;
	guide_id: string;
	slug: string;
	title: string;
	action: 'UPDATE' | 'DELETE';
	data: Guide;
	replaced_at: string;
};

export type ResourceKind = 'programme' | 'outil' | 'script' | 'document' | 'canevas' | 'formulaire';
export type Resource = {
	id: string;
	kind: ResourceKind;
	name: string;
	description: string;
	version: string | null;
	category: CategorySlug | null;
	file_path: string | null;
	file_name: string | null;
	file_size: number | null;
	mime_type: string | null;
	external_url: string | null;
	guide_id: string | null;
	tags: string[];
	author_name: string | null;
	city: string | null;
	downloads: number;
	created_at: string;
};

export type LinkItem = {
	id: string;
	group_name: string;
	name: string;
	description: string;
	url: string | null;
	internal: boolean;
	sort: number;
};

export type CategorySlug =
	| 'navigateurs-certificats'
	| 'java'
	| 'applications'
	| 'signature'
	| 'banque'
	| 'messagerie'
	| 'reseau'
	| 'impression'
	| 'postes'
	| 'securite';

export const GUIDE_LIST_COLUMNS =
	'id,slug,title,summary,category,codes,level,duration,author_name,city,views,created_at,updated_at';

/** Téléverse un fichier dans un bucket privé, avec suivi de la progression. */
export async function uploadWithProgress(
	bucket: string,
	path: string,
	file: File,
	onProgress?: (ratio: number) => void,
): Promise<void> {
	const { data } = await supabase.auth.getSession();
	const token = data.session?.access_token;
	if (!token) throw new Error('Session expirée, reconnectez-vous.');
	await new Promise<void>((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open('POST', `${SUPABASE_URL}/storage/v1/object/${bucket}/${path.split('/').map(encodeURIComponent).join('/')}`);
		xhr.setRequestHeader('Authorization', `Bearer ${token}`);
		xhr.setRequestHeader('apikey', SUPABASE_KEY);
		xhr.setRequestHeader('x-upsert', 'false');
		xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
		xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total);
		xhr.onload = () => {
			if (xhr.status >= 200 && xhr.status < 300) return resolve();
			let msg = `Erreur ${xhr.status}`;
			try {
				const j = JSON.parse(xhr.responseText);
				msg = j.message || j.error || msg;
			} catch {}
			if (xhr.status === 413 || /exceeded|too large/i.test(msg)) msg = 'Fichier trop volumineux (50 Mo maximum). Utilisez un lien externe.';
			reject(new Error(msg));
		};
		xhr.onerror = () => reject(new Error('Connexion interrompue pendant l’envoi.'));
		xhr.send(file);
	});
}

/** Ouvre le téléchargement d'un fichier privé via une URL signée (valable 60 s). */
export async function downloadResource(r: Resource) {
	if (r.external_url && !r.file_path) {
		window.open(r.external_url, '_blank', 'noopener');
	} else if (r.file_path) {
		const { data, error } = await supabase.storage
			.from('fichiers')
			.createSignedUrl(r.file_path, 60, { download: r.file_name ?? true });
		if (error) throw error;
		window.location.href = data.signedUrl;
	}
	await supabase.rpc('increment_downloads', { resource: r.id });
}

/** Nom de fichier sûr pour le stockage. */
export const safeName = (name: string) =>
	name
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.replace(/[^A-Za-z0-9._-]+/g, '-')
		.replace(/-+/g, '-')
		.slice(-120);
