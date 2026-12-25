import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Loader2, X, XCircle } from 'lucide-react';

/* ───────── Toasts ───────── */
type Toast = { id: number; text: string; kind: 'ok' | 'err' };
const ToastCtx = createContext<(text: string, kind?: Toast['kind']) => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<Toast[]>([]);
	const push = useCallback((text: string, kind: Toast['kind'] = 'ok') => {
		const id = Date.now() + Math.random();
		setToasts((t) => [...t, { id, text, kind }]);
		setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
	}, []);
	return (
		<ToastCtx.Provider value={push}>
			{children}
			<div className="pointer-events-none fixed right-4 bottom-4 z-[70] flex flex-col gap-2">
				{toasts.map((t) => (
					<div key={t.id} className="rise card pointer-events-auto flex items-center gap-2.5 px-4 py-3 text-sm font-semibold text-ink shadow-2xl">
						{t.kind === 'ok' ? <CheckCircle2 size={18} className="text-ok" /> : <XCircle size={18} className="text-danger" />}
						{t.text}
					</div>
				))}
			</div>
		</ToastCtx.Provider>
	);
}

/* ───────── Fenêtre modale ───────── */
export function Modal({
	open,
	onClose,
	title,
	children,
	wide,
}: {
	open: boolean;
	onClose: () => void;
	title: string;
	children: ReactNode;
	wide?: boolean;
}) {
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
		document.addEventListener('keydown', onKey);
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = '';
		};
	}, [open, onClose]);
	if (!open) return null;
	return createPortal(
		<div className="fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onMouseDown={onClose}>
			<div
				role="dialog"
				aria-modal="true"
				aria-label={title}
				className={`rise card w-full ${wide ? 'max-w-3xl' : 'max-w-lg'} bg-panel shadow-2xl`}
				onMouseDown={(e) => e.stopPropagation()}
			>
				<div className="flex items-center justify-between border-b border-line px-5 py-4">
					<h2 className="text-lg font-extrabold text-ink">{title}</h2>
					<button className="btn-icon" onClick={onClose} aria-label="Fermer">
						<X size={18} />
					</button>
				</div>
				<div className="p-5">{children}</div>
			</div>
		</div>,
		document.body,
	);
}

export function Spinner({ label = 'Chargement…' }: { label?: string }) {
	return (
		<div className="flex items-center justify-center gap-2 py-16 text-sm text-muted">
			<Loader2 size={18} className="animate-spin" /> {label}
		</div>
	);
}

export function Empty({ icon, title, text, action }: { icon: ReactNode; title: string; text: string; action?: ReactNode }) {
	return (
		<div className="card relative overflow-hidden px-6 py-14 text-center">
			<div className="motif pointer-events-none absolute inset-0 opacity-[0.07]" />
			<div className="relative mx-auto grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-strong">{icon}</div>
			<p className="relative mt-4 text-lg font-extrabold text-ink">{title}</p>
			<p className="relative mx-auto mt-1 max-w-md text-sm text-muted">{text}</p>
			{action && <div className="relative mt-5">{action}</div>}
		</div>
	);
}

export function PageHeader({ title, text, actions, eyebrow }: { title: string; text?: string; actions?: ReactNode; eyebrow?: ReactNode }) {
	return (
		<header className="mb-8 flex flex-wrap items-end justify-between gap-4">
			<div className="min-w-0">
				{eyebrow && <div className="mb-2">{eyebrow}</div>}
				<h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h1>
				{text && <p className="mt-2 max-w-2xl text-muted">{text}</p>}
			</div>
			{actions && <div className="flex flex-wrap gap-2">{actions}</div>}
		</header>
	);
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
	return (
		<label className="block">
			<span className="label">{label}</span>
			{children}
			{hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
		</label>
	);
}
