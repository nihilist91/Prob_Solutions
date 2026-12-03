// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Adresse publique du site (GitHub Pages).
// Si le dépôt est renommé, changer BASE (ou définir la variable d'environnement SITE_BASE).
const SITE = process.env.SITE_URL ?? 'https://nihilist91.github.io';
const BASE = process.env.SITE_BASE ?? '/Prob_Solutions';
const REPO = 'https://github.com/nihilist91/Prob_Solutions';

// Une entrée de menu par catégorie qui contient au moins un guide.
const categories = JSON.parse(readFileSync(new URL('./src/data/categories.json', import.meta.url), 'utf8'));
const categoryGroups = categories
	.filter((c) => {
		const dir = new URL(`./src/content/docs/guides/${c.slug}/`, import.meta.url);
		return existsSync(dir) && readdirSync(dir).some((f) => /\.mdx?$/.test(f));
	})
	.map((c) => ({ label: c.label, items: [{ autogenerate: { directory: `guides/${c.slug}` } }] }));

export default defineConfig({
	site: SITE,
	base: BASE,
	integrations: [
		starlight({
			title: 'Relais IT',
			description:
				"La base de connaissances partagée des informaticiens des postes comptables : guides, solutions, codes d'erreur et liens utiles.",
			logo: { src: './src/assets/logo.svg', replacesTitle: false },
			favicon: '/favicon.svg',
			defaultLocale: 'root',
			locales: { root: { label: 'Français', lang: 'fr' } },
			lastUpdated: true,
			editLink: { baseUrl: `${REPO}/edit/master/` },
			social: [{ icon: 'github', label: 'GitHub', href: REPO }],
			customCss: [
				'@fontsource-variable/plus-jakarta-sans',
				'@fontsource-variable/jetbrains-mono',
				'./src/styles/theme.css',
			],
			components: {
				PageTitle: './src/components/overrides/PageTitle.astro',
				Footer: './src/components/overrides/Footer.astro',
			},
			sidebar: [
				{
					label: 'Démarrer',
					items: [
						{ label: 'Accueil', link: '/' },
						{ label: "Codes d'erreur", link: '/codes/' },
						{ label: 'Liens utiles', link: '/liens/' },
						{ label: 'Diagnostic express', link: '/diagnostic/' },
					],
				},
				...categoryGroups,
				{ label: 'Participer', items: [{ autogenerate: { directory: 'aide' } }] },
			],
		}),
	],
});
