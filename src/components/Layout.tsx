import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, Link, useLocation } from 'react-router';
import { BookOpen, Download, FileBox, Hash, Home, Link2, LogOut, Menu, Moon, Search, Stethoscope, Sun, UserRound, X } from 'lucide-react';
import { useAuth } from '../lib/auth';
import { getIdentity } from '../lib/identity';
import { openSearch } from './CommandPalette';
import IdentityModal from './IdentityModal';
import { useInstallPrompt } from '../lib/install';

const NAV = [
	{ to: '/', label: 'Accueil', icon: Home, end: true },
	{ to: '/guides', label: 'Guides', icon: BookOpen },
	{ to: '/outils', label: 'Outils & programmes', icon: FileBox },
	{ to: '/codes', label: "Codes d'erreur", icon: Hash },
	{ to: '/diagnostic', label: 'Diagnostic express', icon: Stethoscope },
	{ to: '/liens', label: 'Liens utiles', icon: Link2 },
];

export function Logo({ size = 34 }: { size?: number }) {
	return <img src={`${import.meta.env.BASE_URL}logo.svg`} width={size} height={size} alt="" />;
}

function useTheme() {
	const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'dark');
	useEffect(() => {
		document.documentElement.dataset.theme = theme;
		localStorage.setItem('ri-theme', theme);
	}, [theme]);
	return [theme, () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))] as const;
}

export default function Layout({ children }: { children: ReactNode }) {
	const { isAdmin, signOut } = useAuth();
	const [theme, toggleTheme] = useTheme();
	const [menu, setMenu] = useState(false);
	const [who, setWho] = useState(getIdentity());
	const [editWho, setEditWho] = useState(false);
	const loc = useLocation();
	const { canInstall, install } = useInstallPrompt();

	useEffect(() => setMenu(false), [loc.pathname]);
	useEffect(() => {
		const f = () => setWho(getIdentity());
		window.addEventListener('ri-identity', f);
		return () => window.removeEventListener('ri-identity', f);
	}, []);

	const sidebar = (
		<div className="flex h-full flex-col">
			<Link to="/" className="flex items-center gap-2.5 px-5 pt-5 pb-6">
				<Logo />
				<span>
					<span className="block text-lg leading-none font-extrabold tracking-tight text-ink">Relais IT</span>
					<span className="text-[11px] font-semibold text-muted">Entre informaticiens</span>
				</span>
			</Link>
			<button
				onClick={() => openSearch()}
				className="mx-3 mb-4 flex items-center gap-2.5 rounded-xl border border-line-strong bg-bg px-3 py-2.5 text-left text-sm text-faint transition hover:border-accent"
			>
				<Search size={16} />
				<span className="flex-1">Rechercher…</span>
				<kbd className="rounded-md border border-line-strong px-1.5 font-mono text-[10px]">Ctrl K</kbd>
			</button>
			<nav className="flex-1 space-y-0.5 px-3">
				{NAV.map(({ to, label, icon: Icon, end }) => (
					<NavLink
						key={to}
						to={to}
						end={end}
						className={({ isActive }) =>
							`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
								isActive ? 'bg-accent-soft text-accent-strong' : 'text-body hover:bg-surface-2 hover:text-ink'
							}`
						}
					>
						<Icon size={18} />
						{label}
					</NavLink>
				))}
			</nav>
			{canInstall && (
				<button
					onClick={install}
					className="mx-3 mb-1 flex items-center gap-3 rounded-xl border border-accent/40 bg-accent-soft px-3 py-2.5 text-left text-sm font-bold text-accent-strong transition hover:brightness-110"
				>
					<Download size={18} />
					<span>
						Installer l'application
						<span className="block text-[11px] font-semibold text-muted">Une icône sur le bureau ou le téléphone</span>
					</span>
				</button>
			)}
			<div className="m-3 rounded-2xl border border-line bg-surface p-3">
				<button onClick={() => setEditWho(true)} className="flex w-full items-center gap-2.5 text-left" title="Modifier mon pseudo et ma ville">
					<span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-extrabold text-accent-strong">
						{who?.pseudo ? who.pseudo[0].toUpperCase() : <UserRound size={16} />}
					</span>
					<span className="min-w-0">
						<span className="block truncate text-sm font-bold text-ink">{who?.pseudo ?? 'Qui êtes-vous ?'}</span>
						<span className="block truncate text-xs text-muted">
							{who?.ville ?? 'Cliquez pour vous présenter'}
							{isAdmin && ' · admin'}
						</span>
					</span>
				</button>
				<div className="mt-3 flex gap-1 border-t border-line pt-2">
					<button className="btn-icon flex-1" onClick={toggleTheme} title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}>
						{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
					</button>
					<button className="btn-icon flex-1" onClick={signOut} title="Se déconnecter">
						<LogOut size={17} />
					</button>
				</div>
			</div>
		</div>
	);

	return (
		<div className="min-h-dvh lg:pl-72">
			<aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r border-line bg-panel lg:block">{sidebar}</aside>

			<header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-panel/85 px-4 py-3 backdrop-blur lg:hidden">
				<button className="btn-icon" onClick={() => setMenu(true)} aria-label="Menu">
					<Menu size={20} />
				</button>
				<Link to="/" className="flex items-center gap-2 font-extrabold text-ink">
					<Logo size={26} /> Relais IT
				</Link>
				<button className="btn-icon ml-auto" onClick={() => openSearch()} aria-label="Rechercher">
					<Search size={20} />
				</button>
			</header>

			{menu && (
				<div className="fixed inset-0 z-50 bg-black/60 lg:hidden" onClick={() => setMenu(false)}>
					<aside className="rise h-full w-72 bg-panel" onClick={(e) => e.stopPropagation()}>
						<button className="btn-icon absolute top-4 left-60" onClick={() => setMenu(false)} aria-label="Fermer">
							<X size={20} />
						</button>
						{sidebar}
					</aside>
				</div>
			)}

			<main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-12">{children}</main>
			<IdentityModal open={editWho || !who} onClose={() => setEditWho(false)} />
		</div>
	);
}
