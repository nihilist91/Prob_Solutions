import { Link } from 'react-router';
import { Clock, Eye, MapPin } from 'lucide-react';
import type { Guide } from '../lib/supabase';
import { categoryOf, FallbackIcon } from '../lib/categories';
import { timeAgo } from '../lib/format';

export default function GuideCard({ g }: { g: Pick<Guide, 'slug' | 'title' | 'summary' | 'category' | 'codes' | 'duration' | 'city' | 'views' | 'updated_at'> }) {
	const cat = categoryOf(g.category);
	const Icon = cat?.icon ?? FallbackIcon;
	return (
		<Link
			to={`/guides/${g.slug}`}
			className="card group flex flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-accent/60 hover:shadow-[var(--shadow-glow)]"
		>
			<div className="flex items-center gap-2 text-xs font-bold text-muted">
				<span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent-strong">
					<Icon size={15} />
				</span>
				{cat?.label}
			</div>
			<h3 className="text-[17px] leading-snug font-extrabold text-ink group-hover:text-accent-strong">{g.title}</h3>
			<p className="line-clamp-2 text-sm text-muted">{g.summary}</p>
			<div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-xs text-faint">
				{g.codes.slice(0, 1).map((c) => (
					<span key={c} className="chip-code">
						{c}
					</span>
				))}
				{g.duration && (
					<span className="flex items-center gap-1">
						<Clock size={13} /> {g.duration}
					</span>
				)}
				{g.city && (
					<span className="flex items-center gap-1">
						<MapPin size={13} /> {g.city}
					</span>
				)}
				<span className="flex items-center gap-1">
					<Eye size={13} /> {g.views}
				</span>
				<span className="ml-auto">{timeAgo(g.updated_at)}</span>
			</div>
		</Link>
	);
}
