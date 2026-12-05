import { useState } from 'react';
import { Loader2, LockKeyhole } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Logo } from '../components/Layout';

export default function Login() {
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [error, setError] = useState('');
	const [busy, setBusy] = useState(false);

	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError('');
		const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
		setBusy(false);
		if (error) setError(/invalid/i.test(error.message) ? 'Identifiant ou mot de passe incorrect.' : error.message);
	}

	return (
		<div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
			<section className="relative hidden overflow-hidden bg-panel lg:block">
				<div className="motif absolute inset-0 opacity-[0.12]" />
				<div className="absolute -top-32 -left-32 size-[34rem] rounded-full bg-accent/20 blur-3xl" />
				<div className="absolute -right-24 -bottom-40 size-[28rem] rounded-full bg-amber/15 blur-3xl" />
				<div className="relative flex h-full flex-col justify-between p-12">
					<div className="flex items-center gap-3">
						<Logo size={40} />
						<span className="text-xl font-extrabold text-ink">Relais IT</span>
					</div>
					<div>
						<p className="max-w-lg text-5xl leading-[1.05] font-extrabold tracking-tight text-ink">
							Quelqu'un a déjà{' '}
							<span className="bg-gradient-to-r from-accent to-amber bg-clip-text text-transparent">résolu</span> votre problème.
						</p>
						<p className="mt-5 max-w-md text-lg text-muted">
							Les guides, outils et programmes des informaticiens de toutes les villes, au même endroit.
						</p>
					</div>
					<div className="flex gap-3 text-sm text-muted">
						{['Guides pas à pas', 'Outils & programmes', "Codes d'erreur"].map((t) => (
							<span key={t} className="chip">
								{t}
							</span>
						))}
					</div>
				</div>
			</section>

			<section className="flex items-center justify-center p-6">
				<form onSubmit={submit} className="rise w-full max-w-sm">
					<div className="mb-8 flex items-center gap-3 lg:hidden">
						<Logo size={36} />
						<span className="text-xl font-extrabold text-ink">Relais IT</span>
					</div>
					<div className="mb-6 grid size-12 place-items-center rounded-2xl bg-accent-soft text-accent-strong">
						<LockKeyhole size={22} />
					</div>
					<h1 className="text-3xl font-extrabold tracking-tight text-ink">Connexion</h1>
					<p className="mt-1.5 text-muted">Espace réservé aux informaticiens. Demandez l'accès à un collègue.</p>
					<div className="mt-8 space-y-4">
						<label className="block">
							<span className="label">Identifiant (e-mail)</span>
							<input className="input" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
						</label>
						<label className="block">
							<span className="label">Mot de passe</span>
							<input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
						</label>
						{error && <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">{error}</p>}
						<button className="btn-primary w-full py-3" disabled={busy}>
							{busy && <Loader2 size={16} className="animate-spin" />} Se connecter
						</button>
					</div>
				</form>
			</section>
		</div>
	);
}
