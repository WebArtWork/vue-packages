import { useHead } from '@unhead/vue';
import { computed, inject, provide, toValue, type InjectionKey, type MaybeRefOrGetter } from 'vue';

/** What a page tells search engines and link previews. */
export interface PageMetaData {
	title?: string;
	/** Added after `title` (for example ` | Company`). An empty string drops the default suffix. */
	titleSuffix?: string;
	description?: string;
	/** Absolute or site-relative URL of the share image. */
	image?: string;
	robots?: string;
	/** Absolute canonical URL, or a path that is resolved against `siteUrl`. */
	canonical?: string;
	/** `og:type`, default `website`. */
	type?: string;
	/** `twitter:card`, default `summary_large_image` when there is an image. */
	twitterCard?: string;
}

export interface MetaDefaults extends PageMetaData {
	/** `https://example.com`; makes canonical and image URLs absolute. */
	siteUrl?: string;
}

const META_DEFAULTS: InjectionKey<MaybeRefOrGetter<MetaDefaults>> = Symbol('wawjs-meta-defaults');

/** Sets the defaults every `usePageMeta()` below this component starts from. Call it in `setup`. */
export function provideMetaDefaults(defaults: MaybeRefOrGetter<MetaDefaults>): void {
	provide(META_DEFAULTS, defaults);
}

/** The defaults of the nearest `provideMetaDefaults()`, or none. */
export function useMetaDefaults(): MetaDefaults {
	return toValue(inject(META_DEFAULTS, {}));
}

const _absoluteUrlPattern = /^https?:\/\//i;

const _trimTrailingSlash = (value: string): string =>
	value.endsWith('/') ? value.slice(0, -1) : value;

/** `siteUrl` + `value`, unless `value` is already absolute. Empty values give `undefined`. */
export function buildAbsoluteUrl(
	siteUrl: string,
	value: string | null | undefined,
): string | undefined {
	if (typeof value !== 'string' || !value.trim()) return undefined;

	const normalized = value.trim();

	if (_absoluteUrlPattern.test(normalized)) return normalized;

	return `${_trimTrailingSlash(siteUrl)}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}

/**
 * Absolute canonical URL of a path. Paths other than `/` end with `/`, because pre-rendered pages are served from
 * `<path>/index.html` and static hosts such as GitHub Pages redirect `/about` to `/about/`.
 */
export function buildCanonicalUrl(siteUrl: string, url: string): string {
	const path = url.split(/[?#]/)[0] || '/';
	const normalizedPath = path.startsWith('/') ? path : `/${path}`;
	const site = _trimTrailingSlash(siteUrl);

	if (normalizedPath === '/') return site;

	return `${site}${normalizedPath.endsWith('/') ? normalizedPath : `${normalizedPath}/`}`;
}

/** Merges the page values over the defaults and resolves the URLs; the result is what `usePageMeta` writes. */
export function resolvePageMeta(defaults: MetaDefaults, page: PageMetaData): PageMetaData {
	const merged = { ...defaults, ...page };
	const siteUrl = defaults.siteUrl ?? '';
	const suffix = page.titleSuffix ?? defaults.titleSuffix ?? '';
	const noindex = /\bnoindex\b/i.test(merged.robots ?? '');
	const image = siteUrl ? buildAbsoluteUrl(siteUrl, merged.image) : merged.image;
	const canonical = noindex
		? undefined
		: page.canonical && (_absoluteUrlPattern.test(page.canonical) || !siteUrl)
			? page.canonical
			: siteUrl && page.canonical
				? buildCanonicalUrl(siteUrl, page.canonical)
				: undefined;

	return {
		title: merged.title ? `${merged.title}${suffix}` : undefined,
		description: merged.description,
		image,
		robots: merged.robots,
		canonical,
		type: merged.type ?? 'website',
		twitterCard: merged.twitterCard ?? (image ? 'summary_large_image' : 'summary'),
	};
}

/** A `<meta name>` or `<meta property>` tag. */
export type MetaTag = { name: string; content: string } | { property: string; content: string };

/** The meta and link tags of resolved page meta, in the order `usePageMeta` writes them. */
export function pageMetaTags(meta: PageMetaData): {
	meta: MetaTag[];
	link: { rel: 'canonical'; href: string }[];
} {
	const tags: MetaTag[] = [];
	const add = (key: 'name' | 'property', id: string, content: string | undefined) => {
		if (content) tags.push(key === 'name' ? { name: id, content } : { property: id, content });
	};

	add('property', 'og:title', meta.title);
	add('name', 'twitter:title', meta.title);
	add('name', 'description', meta.description);
	add('property', 'og:description', meta.description);
	add('name', 'twitter:description', meta.description);
	add('property', 'og:image', meta.image);
	add('name', 'twitter:image', meta.image);
	add('name', 'robots', meta.robots);
	add('property', 'og:url', meta.canonical);
	add('property', 'og:type', meta.type);
	add('name', 'twitter:card', meta.twitterCard);

	return {
		meta: tags,
		link: meta.canonical ? [{ rel: 'canonical' as const, href: meta.canonical }] : [],
	};
}

/**
 * Writes the head tags of a page: title, description, robots, canonical link and the Open Graph and Twitter
 * copies, through `@unhead/vue` (vite-ssg renders them into the pre-rendered HTML). A page that asks not to be
 * indexed (`noindex`) gets neither a canonical link nor `og:url`. Call it in `setup`; a ref or getter keeps the tags
 * in step with the page (for example after a language switch).
 */
export function usePageMeta(page: MaybeRefOrGetter<PageMetaData>): void {
	const defaults = inject(META_DEFAULTS, {});
	const resolved = computed(() => resolvePageMeta(toValue(defaults), toValue(page)));
	const tags = computed(() => pageMetaTags(resolved.value));

	useHead({
		title: () => resolved.value.title,
		meta: () => tags.value.meta,
		link: () => tags.value.link,
	});
}

/**
 * A schema.org JSON-LD block in the head. `<` is escaped, so text from data files can never close the script
 * element. Call it in `setup`.
 */
export function useJsonLd(data: MaybeRefOrGetter<Record<string, unknown>>, id?: string): void {
	useHead({
		script: () => [
			{
				...(id ? { id } : {}),
				type: 'application/ld+json',
				innerHTML: JSON.stringify(toValue(data)).replace(/</g, '\\u003c'),
			},
		],
	});
}
