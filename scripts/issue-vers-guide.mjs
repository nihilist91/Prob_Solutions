// Transforme une fiche « Proposer une solution » (issue GitHub) en fichier Markdown de guide.
// Utilisé par .github/workflows/publier.yml — peut aussi être lancé à la main :
//   ISSUE_TITLE="…" ISSUE_BODY="$(cat corps.md)" node scripts/issue-vers-guide.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const categories = JSON.parse(readFileSync(new URL('../src/data/categories.json', import.meta.url), 'utf8'));

/** Découpe le corps d'une issue de formulaire en { "Libellé": "valeur" }. */
export function lireFormulaire(body) {
	const champs = {};
	const parties = body.replace(/\r\n/g, '\n').split(/^### /m).slice(1);
	for (const p of parties) {
		const [label, ...reste] = p.split('\n');
		const valeur = reste.join('\n').trim();
		champs[label.trim()] = valeur === '_No response_' ? '' : valeur;
	}
	return champs;
}

export const slugifier = (s) =>
	s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 70)
		.replace(/-+$/, '');

/** Rend le texte sûr pour Markdown : images HTML → Markdown, puis plus aucune balise HTML. */
export function nettoyer(texte) {
	return texte
		.replace(/<img\b[^>]*>/gi, (tag) => {
			const src = tag.match(/\bsrc="([^"]+)"/i)?.[1];
			const alt = tag.match(/\balt="([^"]*)"/i)?.[1] ?? '';
			return src ? `![${alt}](${src})` : '';
		})
		.replace(/</g, '&lt;');
}

export function genererGuide({ titre, body, numero, url }) {
	const f = lireFormulaire(body);
	const categorie = categories.find((c) => c.label === f['Catégorie']) ?? categories.find((c) => c.slug === 'postes');
	const titrePropre = titre.replace(/^solution\s*:\s*/i, '').trim();
	const codes = (f["Code(s) d'erreur affiché(s)"] ?? '')
		.split(/[,;\n]/)
		.map((c) => c.trim())
		.filter(Boolean);

	const fm = [
		'---',
		`title: ${JSON.stringify(titrePropre)}`,
		`description: ${JSON.stringify((f['En une phrase'] ?? '').replace(/\s+/g, ' ').slice(0, 220))}`,
		codes.length ? `codes: ${JSON.stringify(codes)}` : null,
		f['Durée approximative'] ? `duree: ${JSON.stringify(f['Durée approximative'])}` : null,
		f['Niveau'] ? `niveau: ${JSON.stringify(f['Niveau'])}` : null,
		f['Votre pseudo (facultatif)'] ? `auteur: ${JSON.stringify(f['Votre pseudo (facultatif)'])}` : null,
		f['Votre ville (facultatif)'] ? `ville: ${JSON.stringify(f['Votre ville (facultatif)'])}` : null,
		'---',
	].filter((l) => l !== null);

	const section = (titreSection, cle) => (f[cle] ? `## ${titreSection}\n\n${nettoyer(f[cle])}\n` : null);
	const contenu = [
		nettoyer(f['En une phrase'] ?? '') + '\n',
		section('Symptôme', 'Symptôme'),
		section('Cause', 'Cause'),
		section('Solution', 'Solution'),
		section('Vérification', 'Vérification'),
		url ? `<small>Proposé via la fiche [#${numero}](${url}).</small>\n` : null,
	].filter(Boolean);

	const slug = slugifier(titrePropre) || `guide-${numero}`;
	const dossier = `src/content/docs/guides/${categorie.slug}`;
	let chemin = `${dossier}/${slug}.md`;
	if (existsSync(chemin)) chemin = `${dossier}/${slug}-${numero}.md`;
	return { chemin, dossier, texte: `${fm.join('\n')}\n\n${contenu.join('\n')}`, slug, categorie };
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
	const g = genererGuide({
		titre: process.env.ISSUE_TITLE ?? '',
		body: process.env.ISSUE_BODY ?? '',
		numero: process.env.ISSUE_NUMBER ?? '0',
		url: process.env.ISSUE_URL,
	});
	mkdirSync(g.dossier, { recursive: true });
	writeFileSync(g.chemin, g.texte);
	console.log(g.chemin);
	if (process.env.GITHUB_OUTPUT) {
		writeFileSync(process.env.GITHUB_OUTPUT, `chemin=${g.chemin}\npage=guides/${g.categorie.slug}/${g.slug}/\n`, { flag: 'a' });
	}
}
