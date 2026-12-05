const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
const rel = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' });

export const formatDate = (iso: string) => dateFmt.format(new Date(iso));

export function timeAgo(iso: string) {
	const s = (Date.now() - new Date(iso).getTime()) / 1000;
	const steps: [number, Intl.RelativeTimeFormatUnit][] = [
		[60, 'second'],
		[60, 'minute'],
		[24, 'hour'],
		[30, 'day'],
		[12, 'month'],
	];
	let v = s;
	for (const [n, unit] of steps) {
		if (Math.abs(v) < n) return rel.format(-Math.round(v), unit);
		v /= n;
	}
	return rel.format(-Math.round(v), 'year');
}

export function formatSize(bytes?: number | null) {
	if (!bytes) return '';
	const u = ['o', 'Ko', 'Mo', 'Go'];
	let i = 0;
	let n = bytes;
	while (n >= 1024 && i < u.length - 1) {
		n /= 1024;
		i++;
	}
	return `${n.toFixed(n < 10 && i > 0 ? 1 : 0).replace('.', ',')} ${u[i]}`;
}

export const slugify = (s: string) =>
	s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 70)
		.replace(/-+$/, '');

export const plural = (n: number, one: string, many = one + 's') => `${n} ${n > 1 ? many : one}`;
