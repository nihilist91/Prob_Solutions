import { useState } from 'react';
import { Modal, Field } from './ui';
import { getIdentity, setIdentity } from '../lib/identity';

export default function IdentityModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const cur = getIdentity();
	const [pseudo, setPseudo] = useState(cur?.pseudo ?? '');
	const [ville, setVille] = useState(cur?.ville ?? '');
	return (
		<Modal open={open} onClose={() => cur && onClose()} title="Qui êtes-vous ?">
			<form
				className="space-y-4"
				onSubmit={(e) => {
					e.preventDefault();
					setIdentity({ pseudo: pseudo.trim(), ville: ville.trim() });
					onClose();
				}}
			>
				<p className="text-sm text-muted">
					Le compte est partagé entre tous les informaticiens. Votre pseudo et votre ville signent les guides et fichiers que vous ajoutez. Ils
					restent enregistrés dans ce navigateur.
				</p>
				<Field label="Pseudo">
					<input className="input" required minLength={2} value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder="ex. nihilist91" autoFocus />
				</Field>
				<Field label="Ville / poste">
					<input className="input" required value={ville} onChange={(e) => setVille(e.target.value)} placeholder="ex. Assa" />
				</Field>
				<button className="btn-primary w-full">Enregistrer</button>
			</form>
		</Modal>
	);
}
