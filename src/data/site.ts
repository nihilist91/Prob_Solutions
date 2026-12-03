export const REPO = 'https://github.com/nihilist91/Prob_Solutions';
export const PROPOSER_URL = `${REPO}/issues/new?template=solution.yml`;
export const SIGNALER_URL = (titre: string) =>
	`${REPO}/issues/new?template=correction.yml&title=${encodeURIComponent('Correction : ' + titre)}`;

/** Préfixe une URL interne avec la base du site (GitHub Pages sert le site sous /Prob_Solutions). */
export const url = (path: string) =>
	`${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
