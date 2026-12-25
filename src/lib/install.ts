import { useEffect, useState } from 'react';

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/** Bouton « Installer l'application » : disponible quand le navigateur le propose. */
export function useInstallPrompt() {
	const [evt, setEvt] = useState<PromptEvent | null>(null);
	const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches);
	useEffect(() => {
		const onPrompt = (e: Event) => {
			e.preventDefault();
			setEvt(e as PromptEvent);
		};
		const onInstalled = () => {
			setInstalled(true);
			setEvt(null);
		};
		window.addEventListener('beforeinstallprompt', onPrompt);
		window.addEventListener('appinstalled', onInstalled);
		return () => {
			window.removeEventListener('beforeinstallprompt', onPrompt);
			window.removeEventListener('appinstalled', onInstalled);
		};
	}, []);
	const install = async () => {
		if (!evt) return;
		await evt.prompt();
		await evt.userChoice;
		setEvt(null);
	};
	return { canInstall: Boolean(evt) && !installed, install };
}
