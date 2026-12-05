import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { Hash, PenSquare, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Empty, PageHeader, Spinner } from '../components/ui';

type Row = { slug: string; title: string; codes: string[] };

export default function Codes() {
	const [rows, setRows] = useState<Row[] | null>(null);
	const [q, setQ] = useState('');
	const { hash } = useLocation();
	const cible = decodeURIComponent(hash.slice(1));

	useEffect(() => {
		supabase
			.from('guides')
			.select('slug,title,codes')
			.not('codes', 'eq', '{}')
			.then(({ data }) => setRows((data as Row[]) ?? []));
	}, []);
	useEffect(() => {
		if (cible && rows) document.getElementById(`code-${cible}`)?.scrollIntoView({ block: 'center' });
	}, [cible, rows]);

	const index = useMemo(() => {
		const m = new Map<string, Row[]>();
		(rows ?? []).forEach((r) => r.codes.forEach((c) => m.set(c, [...(m.get(c) ?? []), r])));
		return [...m.entries()].sort(([a], [b]) => a.localeCompare(b)).filter(([c]) => c.toLowerCase().includes(q.trim().toLowerCase()));
	}, [rows, q]);

	return (
		<>
			<PageHeader title="Codes d'erreur" text="Recopiez le code affiché à l'écran : il vous mène au guide qui le résout." />
			<div className="relative mb-6">
				<Search size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-faint" />
				<input className="input py-3.5 pl-11 font-mono text-base" placeholder="ex. SEC_ERROR_UNKNOWN_ISSUER" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
			</div>
			{rows === null ? (
				<Spinner />
			) : index.length ? (
				<div className="space-y-2.5">
					{index.map(([code, guides]) => (
						<div
							id={`code-${code}`}
							key={code}
							className={`card flex flex-wrap items-center gap-x-6 gap-y-2 p-4 ${code === cible ? 'border-accent ring-4 ring-accent-soft' : ''}`}
						>
							<code className="chip-code px-2.5 py-1 text-sm">{code}</code>
							<span className="flex flex-col gap-1">
								{guides.map((g) => (
									<Link key={g.slug} to={`/guides/${g.slug}`} className="font-bold text-ink hover:text-accent-strong">
										{g.title} →
									</Link>
								))}
							</span>
						</div>
					))}
				</div>
			) : (
				<Empty
					icon={<Hash size={24} />}
					title={q ? `Aucun guide pour « ${q} »` : 'Aucun code pour l’instant'}
					text="Vous connaissez la solution ? Écrivez le guide et indiquez ce code : le prochain collègue le trouvera directement."
					action={
						<Link to="/guides/nouveau" className="btn-primary">
							<PenSquare size={16} /> Écrire le guide
						</Link>
					}
				/>
			)}
		</>
	);
}
