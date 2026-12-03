/**
 * Liens utiles affichés sur /liens/ et sur l'accueil.
 * `url` vide = lien à compléter (affiché grisé).
 * Ne mettez ici que des adresses que vous acceptez de voir publiques.
 */
export interface Lien {
	nom: string;
	description: string;
	url?: string;
	/** Indique que le lien ne s'ouvre que depuis le réseau interne. */
	interne?: boolean;
	tags?: string[];
}

export interface GroupeLiens {
	titre: string;
	liens: Lien[];
}

export const groupes: GroupeLiens[] = [
	{
		titre: 'Applications métier',
		liens: [
			{ nom: 'PX PCE', description: 'Portail Oracle (OA_HTML)', url: 'https://pxpce.tgr.gov.ma', interne: true, tags: ['Oracle'] },
			{ nom: 'Gestion Intégrée', description: 'Application de gestion intégrée', interne: true },
			{ nom: 'GID État', description: 'Gestion intégrée de la dépense — État', interne: true, tags: ['GID'] },
			{ nom: 'GID CT', description: 'Gestion intégrée de la dépense — Collectivités', interne: true, tags: ['GID'] },
			{ nom: 'GIR', description: 'Gestion intégrée des recettes', interne: true, tags: ['GIR'] },
			{ nom: 'GIR Reporting', description: 'Rapports GIR', interne: true, tags: ['GIR'] },
			{ nom: 'BPM Worklist', description: 'Liste des tâches BPM', interne: true },
			{ nom: 'MX Payment', description: 'Paiements', interne: true },
			{ nom: 'Applications T.G.R', description: 'Portail des applications', interne: true },
		],
	},
	{
		titre: 'Support & annuaire',
		liens: [
			{ nom: 'JIRA', description: 'Tickets et demandes', interne: true },
			{ nom: 'Annuaire', description: 'Annuaire interne', interne: true },
			{ nom: 'CSE', description: 'Centre de services', interne: true },
		],
	},
	{
		titre: 'Portails publics',
		liens: [
			{ nom: 'Portail des marchés publics', description: 'Consultations, dépôt et suivi des marchés', url: 'https://www.marchespublics.gov.ma' },
			{ nom: 'Site de la TGR', description: 'Site institutionnel', url: 'https://www.tgr.gov.ma' },
		],
	},
];
