import type { CategorySlug } from './supabase';
import { Globe, ShieldCheck, Coffee, LayoutGrid, Network, Printer, Monitor, type LucideIcon } from 'lucide-react';

export const CATEGORIES: { slug: CategorySlug; label: string; description: string; icon: LucideIcon }[] = [
	{ slug: 'navigateurs-certificats', label: 'Navigateurs & certificats', description: 'Firefox, exceptions de sécurité, certificats racine.', icon: ShieldCheck },
	{ slug: 'java', label: 'Java & applets', description: 'Plugin Java, ancien Firefox, sécurité Java.', icon: Coffee },
	{ slug: 'applications', label: 'Applications métier', description: 'Accès, erreurs et astuces des applications du poste.', icon: LayoutGrid },
	{ slug: 'reseau', label: 'Réseau & connexion', description: 'Câblage, IP, DNS, proxy, accès aux serveurs.', icon: Network },
	{ slug: 'impression', label: 'Imprimantes & scanners', description: "Pilotes, files d'attente, scanners.", icon: Printer },
	{ slug: 'postes', label: 'Postes de travail', description: 'Windows, comptes, sessions, maintenance.', icon: Monitor },
];

export const categoryOf = (slug?: string | null) => CATEGORIES.find((c) => c.slug === slug);
export const FallbackIcon = Globe;

export const LEVELS = { facile: 'Facile', moyen: 'Moyen', 'avancé': 'Avancé' } as const;
