import { Children, isValidElement, useEffect, useState, type ReactNode } from 'react';
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AlertTriangle, Check, Copy, Info, Lightbulb, OctagonAlert } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { slugify } from '../lib/format';

/* Encadrés « > [!NOTE] Titre » (comme sur GitHub) → <aside class="callout"> */
type MdNode = { type: string; value?: string; children?: MdNode[]; data?: Record<string, unknown> };
function remarkCallouts() {
	const walk = (node: MdNode) => {
		node.children?.forEach(walk);
		if (node.type !== 'blockquote') return;
		const p = node.children?.[0];
		const t = p?.type === 'paragraph' ? p.children?.[0] : undefined;
		const m = t?.type === 'text' ? /^\[!(NOTE|TIP|WARNING|DANGER|IMPORTANT|CAUTION)\][ \t]*([^\n]*)\n?/i.exec(t.value ?? '') : null;
		if (!m || !t || !p) return;
		const type = { important: 'note', caution: 'danger' }[m[1].toLowerCase()] ?? m[1].toLowerCase();
		t.value = (t.value ?? '').slice(m[0].length);
		if (!t.value && p.children!.length === 1) node.children!.shift();
		node.data = { hName: 'aside', hProperties: { className: ['callout', `callout-${type}`], 'data-title': m[2] || '', 'data-type': type } };
	};
	return (tree: MdNode) => walk(tree);
}

const ICONS: Record<string, ReactNode> = {
	note: <Info size={16} />,
	tip: <Lightbulb size={16} />,
	warning: <AlertTriangle size={16} />,
	danger: <OctagonAlert size={16} />,
};
const DEFAULT_TITLES: Record<string, string> = { note: 'À savoir', tip: 'Astuce', warning: 'Attention', danger: 'Danger' };

/* Images stockées dans le bucket privé : storage://images/chemin */
const signedCache = new Map<string, string>();
function StorageImage({ src, alt }: { src: string; alt?: string }) {
	const path = src.replace(/^storage:\/\/images\//, '');
	const [url, setUrl] = useState(signedCache.get(path));
	useEffect(() => {
		if (url) return;
		supabase.storage
			.from('images')
			.createSignedUrl(path, 3600)
			.then(({ data }) => {
				if (data) {
					signedCache.set(path, data.signedUrl);
					setUrl(data.signedUrl);
				}
			});
	}, [path, url]);
	return url ? (
		<a href={url} target="_blank" rel="noopener" className="block">
			<img src={url} alt={alt ?? ''} loading="lazy" />
		</a>
	) : (
		<span className="block h-40 animate-pulse rounded-xl bg-surface-2" />
	);
}

function textOf(node: ReactNode): string {
	if (typeof node === 'string' || typeof node === 'number') return String(node);
	if (Array.isArray(node)) return node.map(textOf).join('');
	if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children);
	return '';
}

function Pre({ children }: { children?: ReactNode }) {
	const [copied, setCopied] = useState(false);
	return (
		<div className="group relative">
			<pre>{children}</pre>
			<button
				type="button"
				className="btn-icon absolute top-2 right-2 bg-surface opacity-0 group-hover:opacity-100 focus:opacity-100"
				title="Copier"
				onClick={() => {
					navigator.clipboard.writeText(textOf(children));
					setCopied(true);
					setTimeout(() => setCopied(false), 1500);
				}}
			>
				{copied ? <Check size={16} className="text-ok" /> : <Copy size={16} />}
			</button>
		</div>
	);
}

export function headingsOf(md: string) {
	return md
		.split('\n')
		.filter((l) => /^##\s+/.test(l))
		.map((l) => {
			const text = l.replace(/^##\s+/, '').replace(/[*_`]/g, '').trim();
			return { text, id: slugify(text) };
		});
}

export default function Markdown({ source }: { source: string }) {
	return (
		<div className="prose-ri">
			<ReactMarkdown
				remarkPlugins={[remarkGfm, remarkCallouts]}
				urlTransform={(url) => (url.startsWith('storage://') ? url : defaultUrlTransform(url))}
				components={{
					h2: ({ children }) => <h2 id={slugify(textOf(children))}>{children}</h2>,
					h3: ({ children }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
					pre: Pre,
					a: ({ href, children }) => (
						<a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noopener">
							{children}
						</a>
					),
					img: ({ src, alt }) =>
						typeof src === 'string' && src.startsWith('storage://') ? (
							<StorageImage src={src} alt={alt} />
						) : (
							<img src={src as string} alt={alt ?? ''} loading="lazy" />
						),
					aside: (props) => {
						const p = props as { 'data-type'?: string; 'data-title'?: string; className?: string; children?: ReactNode };
						const type = p['data-type'] ?? 'note';
						return (
							<aside className={p.className}>
								<p className="callout-title">
									{ICONS[type]}
									{p['data-title'] || DEFAULT_TITLES[type]}
								</p>
								{Children.toArray(p.children)}
							</aside>
						);
					},
				}}
			>
				{source}
			</ReactMarkdown>
		</div>
	);
}
