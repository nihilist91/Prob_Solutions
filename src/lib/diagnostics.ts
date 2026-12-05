/**
 * Arbres du « Diagnostic express ».
 * Chaque nœud est une question (options → nœud suivant) ou un résultat.
 */
export type Noeud =
	| { question: string; aide?: string; options: { label: string; suivant: string }[] }
	| { resultat: string; texte: string; guide?: string; proposer?: boolean };

export type Diagnostic = { id: string; titre: string; description: string; depart: string; noeuds: Record<string, Noeud> };

export const DIAGNOSTICS: Diagnostic[] = [
	{
		id: 'connexion-non-securisee',
		titre: 'Avertissement de sécurité / Java',
		description: "« La connexion n'est pas sécurisée », exception qui ne s'enregistre pas, plugin Java absent.",
		depart: 'debut',
		noeuds: {
			debut: {
				question: 'Que se passe-t-il ?',
				options: [
					{ label: "« La connexion n'est pas sécurisée » (SEC_ERROR_UNKNOWN_ISSUER)", suivant: 'exception' },
					{ label: 'Le plugin Java ne se charge pas', suivant: 'java' },
					{ label: 'Autre chose', suivant: 'autre' },
				],
			},
			exception: {
				question: 'Quand vous ajoutez une exception de sécurité…',
				aide: '« Ajouter une exception… » puis « Confirmer l’exception de sécurité ».',
				options: [
					{ label: 'Le bouton Confirmer reste bloqué si « Conserver de façon permanente » est cochée', suivant: 'override' },
					{ label: "Ça marche, mais l'avertissement revient après redémarrage", suivant: 'override' },
					{ label: 'Ça marche et ça reste : je veux éviter de le refaire sur chaque poste', suivant: 'ac' },
				],
			},
			override: {
				resultat: 'Le fichier des exceptions du profil est abîmé',
				texte: 'Renommez cert_override.txt dans le dossier du profil Firefox, puis ajoutez de nouveau l’exception. Ne touchez pas à cert8.db.',
				guide: 'firefox-exception-securite',
			},
			ac: {
				resultat: 'Importez le certificat racine',
				texte: 'Importer l’autorité de certification dans Firefox supprime l’avertissement pour tous les sites concernés. Voir « Solution durable » dans le guide.',
				guide: 'firefox-exception-securite',
			},
			java: {
				question: 'Quel Firefox utilisez-vous ?',
				aide: 'Le plugin Java ne fonctionne que sur l’ancienne version de Firefox installée pour lui.',
				options: [
					{ label: 'Un Firefox récent / Firefox Developer Edition', suivant: 'java-recent' },
					{ label: "L'ancien Firefox prévu pour Java", suivant: 'autre' },
				],
			},
			'java-recent': {
				resultat: 'Utilisez l’ancien Firefox',
				texte: 'Les versions récentes de Firefox ne prennent plus en charge les plugins (NPAPI) comme Java, et on ne peut pas les réactiver.',
			},
			autre: {
				resultat: 'Pas encore de solution ici',
				texte: 'Cherchez avec le message exact ou le code d’erreur (Ctrl K). Si vous trouvez la solution, écrivez le guide : le prochain collègue gagnera du temps.',
				proposer: true,
			},
		},
	},
];
