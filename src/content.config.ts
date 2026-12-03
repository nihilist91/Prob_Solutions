import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		schema: docsSchema({
			extend: z.object({
				/** Codes d'erreur traités par le guide (recherche par code sur l'accueil). */
				codes: z.array(z.string()).optional(),
				/** Durée approximative de la manipulation, ex. "5 min". */
				duree: z.string().optional(),
				/** Niveau requis. */
				niveau: z.enum(['facile', 'moyen', 'avancé']).optional(),
				/** Ce qui est concerné : logiciel, version, application… */
				concerne: z.array(z.string()).optional(),
				/** Pseudo de l'auteur et ville d'origine (pas de nom complet obligatoire). */
				auteur: z.string().optional(),
				ville: z.string().optional(),
			}),
		}),
	}),
};
