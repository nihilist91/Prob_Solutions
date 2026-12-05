import type { CategorySlug } from './supabase';
import { Globe, ShieldCheck, Coffee, LayoutGrid, Network, Printer, Monitor, PenTool, Landmark, Mail, LockKeyhole, type LucideIcon } from 'lucide-react';

export const CATEGORIES: { slug: CategorySlug; label: string; description: string; icon: LucideIcon }[] = [
	{ slug: 'navigateurs-certificats', label: 'Navigateurs & certificats', description: 'Firefox, exceptions de sécurité, certificats racine.', icon: ShieldCheck },
	{ slug: 'java', label: 'Java & applets', description: 'Plugin Java, ancien Firefox, sécurité Java.', icon: Coffee },
	{ slug: 'applications', label: 'Applications métier', description: 'GID, GIR, PCE, CSE, Aujour : accès, erreurs et procédures.', icon: LayoutGrid },
	{ slug: 'signature', label: 'Signature électronique', description: 'Barid eSign, Sofisigna, tokens SafeNet, ATEXO Sign.', icon: PenTool },
	{ slug: 'banque', label: 'Banque & SIAB', description: 'SIAB, PXPayment, cartes, comptes et formulaires bancaires.', icon: Landmark },
	{ slug: 'messagerie', label: 'Messagerie', description: 'Outlook, OWA, configuration des comptes.', icon: Mail },
	{ slug: 'reseau', label: 'Réseau & connexion', description: 'Câblage, IP, DNS, proxy, accès aux serveurs.', icon: Network },
	{ slug: 'impression', label: 'Imprimantes & scanners', description: "Pilotes, files d'attente, scanners.", icon: Printer },
	{ slug: 'postes', label: 'Postes de travail', description: 'Windows, comptes, sessions, maintenance.', icon: Monitor },
	{ slug: 'securite', label: 'Sécurité & habilitations', description: 'Antivirus, revue des habilitations, mots de passe.', icon: LockKeyhole },
];

export const categoryOf = (slug?: string | null) => CATEGORIES.find((c) => c.slug === slug);
export const FallbackIcon = Globe;

export const LEVELS = { facile: 'Facile', moyen: 'Moyen', 'avancé': 'Avancé' } as const;
