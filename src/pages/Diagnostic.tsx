import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, PenSquare, RotateCcw, Stethoscope } from 'lucide-react';
import { DIAGNOSTICS, type Diagnostic as D } from '../lib/diagnostics';
import { PageHeader } from '../components/ui';

function Arbre({ d }: { d: D }) {
	const [hist, setHist] = useState<{ id: string; choix?: string }[]>([{ id: d.depart }]);
	const cur = d.noeuds[hist[hist.length - 1].id];
	const go = (suivant: string, label: string) => setHist((h) => [...h.slice(0, -1), { ...h[h.length - 1], choix: label }, { id: suivant }]);
	const back = (i: number) => setHist((h) => [...h.slice(0, i), { id: h[i].id }]);

	return (
		<section className="card relative overflow-hidden p-6">
			<div className="pointer-events-none absolute -top-20 -right-20 size-72 rounded-full bg-amber/10 blur-3xl" />
			<div className="relative flex flex-wrap items-center gap-3">
				<span className="rounded-md bg-amber px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-bg uppercase">Diagnostic</span>
				<h2 className="font-extrabold text-ink">{d.titre}</h2>
			</div>
			<p className="relative mt-1 text-sm text-muted">{d.description}</p>

			{hist.length > 1 && (
				<div className="relative mt-4 flex flex-wrap gap-1.5">
					{hist.slice(0, -1).map((h, i) => (
						<button key={i} onClick={() => back(i)} className="max-w-full truncate rounded-full bg-surface-2 px-3 py-1 text-xs text-body hover:text-ink" title="Revenir à cette étape">
							{h.choix} ↩
						</button>
					))}
				</div>
			)}

			<div key={hist.length} className="rise relative mt-5">
				{'question' in cur ? (
					<>
						<p className="text-xl font-extrabold text-ink">{cur.question}</p>
						{cur.aide && <p className="mt-1 text-sm text-muted">{cur.aide}</p>}
						<div className="mt-4 grid gap-2">
							{cur.options.map((o) => (
								<button
									key={o.label}
									onClick={() => go(o.suivant, o.label)}
									className="group flex items-center gap-3 rounded-xl border border-line-strong bg-bg px-4 py-3.5 text-left text-body transition hover:translate-x-1 hover:border-accent hover:text-ink"
								>
									<span className="flex-1">{o.label}</span>
									<ArrowRight size={16} className="text-faint group-hover:text-accent" />
								</button>
							))}
						</div>
					</>
				) : (
					<div className="border-l-4 border-accent pl-4">
						<p className="text-xl font-extrabold text-accent-strong">{cur.resultat}</p>
						<p className="mt-1.5 text-body">{cur.texte}</p>
						<div className="mt-4 flex flex-wrap gap-2">
							{cur.guide && (
								<Link to={`/guides/${cur.guide}`} className="btn-primary">
									Ouvrir le guide <ArrowRight size={16} />
								</Link>
							)}
							{cur.proposer && (
								<Link to="/guides/nouveau" className="btn-primary">
									<PenSquare size={16} /> Écrire le guide
								</Link>
							)}
							<button className="btn-ghost" onClick={() => setHist([{ id: d.depart }])}>
								<RotateCcw size={16} /> Recommencer
							</button>
						</div>
					</div>
				)}
			</div>
		</section>
	);
}

export default function Diagnostic() {
	return (
		<>
			<PageHeader
				eyebrow={
					<span className="inline-grid size-11 place-items-center rounded-xl bg-amber-soft text-amber">
						<Stethoscope size={22} />
					</span>
				}
				title="Diagnostic express"
				text="Répondez à deux ou trois questions : on vous emmène directement au bon guide."
			/>
			<div className="space-y-5">
				{DIAGNOSTICS.map((d) => (
					<Arbre key={d.id} d={d} />
				))}
			</div>
		</>
	);
}
