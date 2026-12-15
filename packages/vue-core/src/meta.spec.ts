// @vitest-environment node
import { createHead, renderSSRHead } from '@unhead/vue/server';
import { createSSRApp, defineComponent, h, ref } from 'vue';
import { renderToString } from 'vue/server-renderer';
import {
	buildAbsoluteUrl,
	buildCanonicalUrl,
	provideMetaDefaults,
	resolvePageMeta,
	useJsonLd,
	usePageMeta,
	type MetaDefaults,
	type PageMetaData,
} from './meta.js';

describe('URLs', () => {
	it('builds absolute URLs', () => {
		expect(buildAbsoluteUrl('https://a.test/', '/logo.png')).toBe('https://a.test/logo.png');
		expect(buildAbsoluteUrl('https://a.test', 'logo.png')).toBe('https://a.test/logo.png');
		expect(buildAbsoluteUrl('https://a.test', 'https://cdn.test/x.png')).toBe(
			'https://cdn.test/x.png',
		);
		expect(buildAbsoluteUrl('https://a.test', ' ')).toBeUndefined();
	});

	it('builds canonical URLs with a trailing slash, like static hosts serve them', () => {
		expect(buildCanonicalUrl('https://a.test/', '/')).toBe('https://a.test');
		expect(buildCanonicalUrl('https://a.test', '/about')).toBe('https://a.test/about/');
		expect(buildCanonicalUrl('https://a.test', '/about/?x=1#y')).toBe('https://a.test/about/');
	});
});

describe('resolvePageMeta', () => {
	const defaults: MetaDefaults = {
		siteUrl: 'https://a.test',
		titleSuffix: ' | Acme',
		description: 'Default',
		image: '/share.png',
	};

	it('merges the page over the defaults', () => {
		expect(resolvePageMeta(defaults, { title: 'About', canonical: '/about' })).toEqual({
			title: 'About | Acme',
			description: 'Default',
			image: 'https://a.test/share.png',
			robots: undefined,
			canonical: 'https://a.test/about/',
			type: 'website',
			twitterCard: 'summary_large_image',
		});
	});

	it('drops the suffix with an empty titleSuffix', () => {
		expect(resolvePageMeta(defaults, { title: 'Acme', titleSuffix: '' }).title).toBe('Acme');
	});

	it('gives noindex pages no canonical URL', () => {
		expect(
			resolvePageMeta(defaults, { canonical: '/x', robots: 'noindex, nofollow' }).canonical,
		).toBeUndefined();
	});
});

// The root provides the defaults and renders the page, as an app does: inject() reads what a parent provided.
const renderHead = async (setup: () => void, defaults?: MetaDefaults) => {
	const Page = defineComponent({ setup: () => (setup(), () => h('main', 'page')) });
	const app = createSSRApp(
		defineComponent({
			setup: () => {
				if (defaults) provideMetaDefaults(defaults);

				return () => h(Page);
			},
		}),
	);
	const head = createHead();

	app.use(head);
	await renderToString(app);

	return renderSSRHead(head);
};

describe('usePageMeta', () => {
	it('renders the tags into the server head', async () => {
		const { headTags } = await renderHead(
			() => usePageMeta({ title: 'About', description: 'Who we are', canonical: '/about' }),
			{ siteUrl: 'https://a.test', titleSuffix: ' | Acme' },
		);

		expect(headTags).toContain('<title>About | Acme</title>');
		expect(headTags).toContain('<meta name="description" content="Who we are">');
		expect(headTags).toContain('<meta property="og:title" content="About | Acme">');
		expect(headTags).toContain('<link rel="canonical" href="https://a.test/about/">');
		expect(headTags).toContain('<meta property="og:url" content="https://a.test/about/">');
	});

	it('follows a ref', async () => {
		const page = ref<PageMetaData>({ title: 'First' });
		const { headTags } = await renderHead(() => {
			usePageMeta(page);
			page.value = { title: 'Second', robots: 'noindex' };
		});

		expect(headTags).toContain('<title>Second</title>');
		expect(headTags).toContain('<meta name="robots" content="noindex">');
		expect(headTags).not.toContain('canonical');
	});
});

describe('useJsonLd', () => {
	it('escapes < so data cannot close the script', async () => {
		const { headTags } = await renderHead(() => {
			useJsonLd({ name: '</script><b>' }, 'org');
		});

		expect(headTags).toContain('type="application/ld+json"');
		expect(headTags).toContain('id="org"');
		expect(headTags).not.toContain('</script><b>');
		expect(headTags).toContain('\\u003c/script>');
	});
});
