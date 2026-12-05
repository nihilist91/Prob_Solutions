// Le compte est partagé : chacun indique son pseudo et sa ville une fois, gardés dans ce navigateur.
export type Identity = { pseudo: string; ville: string };
const KEY = 'ri-identity';

export function getIdentity(): Identity | null {
	try {
		const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		return v?.pseudo ? v : null;
	} catch {
		return null;
	}
}
export function setIdentity(i: Identity) {
	localStorage.setItem(KEY, JSON.stringify(i));
	window.dispatchEvent(new Event('ri-identity'));
}
