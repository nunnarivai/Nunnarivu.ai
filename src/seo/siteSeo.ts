/**
 * Single source for page metadata, JSON-LD and llms.txt.
 * Everything here is derived from content already published on the site;
 * do not add claims (ratings, awards, client counts) that the pages do not show.
 */
import {
  CONTACT_EMAILS,
  CONTACT_SERVICE_OPTIONS,
  ENTERPRISE_FAQS,
  VERIFIED_SOCIAL_LINKS,
  BODHI_MULTIVERSE_URL,
} from '../new-site/data/enterpriseData';
import { PORTFOLIO_CASE_STUDIES } from '../new-site/data/portfolioData';
import { ACADEMY_TRACKS } from '../new-site/data/academyData';
import { CAREER_GROUPS, CAREER_ROLES, JOB_TERMS, type CareerRole } from '../new-site/data/careersData';
import { SERVICE_PAGES, type ServicePageData } from '../new-site/data/servicesData';
import { ABOUT_FOUNDER } from '../new-site/data/aboutData';

export const SITE_URL = 'https://www.nunnarivu.ai';
const ORG_ID = `${SITE_URL}/#organization`;
const SITE_ID = `${SITE_URL}/#website`;
const OG_COVER = `${SITE_URL}/assets/images/og-cover.jpg`;
const LOGO = `${SITE_URL}/assets/brand/nunnarivu-logo-emblem-v2.png`;

const ORG_SUMMARY =
  'Nunnarivu.ai is an AI company with offices in Thiruchi, India and Manchester, UK. It produces AI video, imagery, voice and films, builds enterprise AI automation and custom software, and trains teams through Nunnarivu.ai Academy.';

export const HOME_META = {
  title: 'AI Video, Film & Enterprise AI Automation | Nunnarivu.ai',
  description:
    'Nunnarivu.ai produces AI video, images, voice and films, and builds enterprise AI automation for brands. Offices in Thiruchi, India and Manchester, UK.',
  canonical: `${SITE_URL}/`,
  ogImage: OG_COVER,
};

export const SERVICES_META = {
  title: 'AI Services: Video, Images, Voice & Automation | Nunnarivu.ai',
  description:
    'AI video, image, voice and film production, plus AI automation and custom software for companies. See each service, how it works and examples of our work.',
  canonical: `${SITE_URL}/services`,
  ogImage: OG_COVER,
};

export const serviceMeta = (s: ServicePageData) => ({
  title: s.metaTitle,
  description: s.metaDescription,
  canonical: `${SITE_URL}/services/${s.slug}`,
  ogImage: `${SITE_URL}${s.image}`,
});

export const NOT_FOUND_META = {
  title: 'Page not found | Nunnarivu.ai',
  description: 'This page does not exist or has moved.',
};

/** Last date the page content or markup really changed. Update it with the content. */
const CONTENT_UPDATED = '2026-12-25';

/** Films went live on the site on this date. */
const VIDEO_PUBLISHED = '2026-12-04T16:05:37+05:30';

/** Real running time in seconds of each case study film (from the files). */
const VIDEO_SECONDS: Record<string, number> = {
  'chola-maritime-heritage-film': 117,
  'luxury-jewelry-editorial-fashion': 30,
  'bizznet-commercial-ad': 41,
  'sk-super-tmt-exam-film': 14,
  'historical-courtyard-martial-arts': 20,
  'chennai-cricket-storytelling': 114,
  'mahabharata-ai-prompt-engineering': 49,
  'student-mentorship-innovation': 8,
  'agriculture-drone-heritage': 21,
  'nunnarivu-original-ai-short-film': 128,
};

const absolute = (path: string) => encodeURI(`${SITE_URL}${path}`);
const isoDuration = (s: number) => `PT${s >= 60 ? `${Math.floor(s / 60)}M` : ''}${s % 60}S`;

export const ABOUT_META = {
  title: 'About Nunnarivu.ai | AI Films, Automation & Training',
  description:
    'Nunnarivu.ai is an AI company in Thiruchi, India and Manchester, UK. Meet the company, its three divisions, how it works and what the Tamil name means.',
  canonical: `${SITE_URL}/about`,
  ogImage: OG_COVER,
};

export const CAREERS_META = {
  title: 'AI Internships in Thiruchi | Nunnarivu.ai',
  description:
    'AI internships in Thiruchi at Nunnarivu.ai and its Academy: AI engineering, agentic AI, automation, machine learning, full stack and AI training.',
  canonical: `${SITE_URL}/careers`,
  ogImage: OG_COVER,
};

export const careerRoleMeta = (r: CareerRole) => ({
  title: `${r.title} Internship, Thiruchi | Nunnarivu.ai`,
  description: `${r.summary} Internship at the Nunnarivu.ai office in Thiruchi, Tamil Nadu. Urgent requirement, apply now.`,
  canonical: `${SITE_URL}/careers/${r.id}`,
  ogImage: OG_COVER,
});

export const ACADEMY_META = {
  title: 'AI Academy: Video, Image, Voice & Prompt Training | Nunnarivu.ai',
  description:
    'Practical AI training from Nunnarivu.ai Academy: AI video and film direction, generative images, voice, prompt engineering and enterprise mentorship.',
  canonical: `${SITE_URL}/academy`,
  ogImage: `${SITE_URL}/assets/new-site/enterprise/academy/academy-banner.webp`,
};

export const BLOG_META = {
  title: 'Nunnarivu Journal — Ideas. Innovation. Intelligence. · Nunnarivu.ai',
  description:
    'Explore perspectives on artificial intelligence, creative technology, digital innovation, and the ideas shaping tomorrow.',
  canonical: `${SITE_URL}/blogs`,
  ogImage: OG_COVER,
};

const services = CONTACT_SERVICE_OPTIONS.filter((s) => s !== 'Other');
const social = Object.fromEntries(VERIFIED_SOCIAL_LINKS.map((s) => [s.id, s.href]));
const [email, secondaryEmail] = CONTACT_EMAILS;
const phone = `+${social.whatsapp.replace(/\D/g, '')}`;

const organization = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: 'Nunnarivu.ai',
  alternateName: ['Nunnarivu', 'Nunnarivu AI'],
  url: `${SITE_URL}/`,
  logo: { '@type': 'ImageObject', url: LOGO, width: 483, height: 543 },
  image: OG_COVER,
  slogan: 'Orchestrating Artificial into Ficial Art',
  description: ORG_SUMMARY,
  email,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'sales',
      email,
      telephone: phone,
      url: `${SITE_URL}/#enterprise-contact`,
    },
    { '@type': 'ContactPoint', contactType: 'customer support', email: secondaryEmail },
  ],
  address: [
    {
      '@type': 'PostalAddress',
      streetAddress: '2nd Floor, Oorvasi Theatre Complex, Annasilai, Chinthamani',
      addressLocality: 'Tiruchirappalli',
      addressRegion: 'Tamil Nadu',
      postalCode: '620002',
      addressCountry: 'IN',
    },
    {
      '@type': 'PostalAddress',
      streetAddress: 'Withington Works, Burton Road, Withington',
      addressLocality: 'Manchester',
      postalCode: 'M20 3EB',
      addressCountry: 'GB',
    },
  ],
  founder: { '@type': 'Person', name: ABOUT_FOUNDER.name, jobTitle: ABOUT_FOUNDER.role },
  parentOrganization: { '@type': 'Organization', name: 'Bodhi Multiverse', url: BODHI_MULTIVERSE_URL },
  sameAs: VERIFIED_SOCIAL_LINKS.filter((s) => s.external && s.id !== 'whatsapp').map(
    (s) => s.href.split('?')[0]
  ),
  knowsAbout: [
    'AI video generation',
    'AI film production',
    'AI image generation',
    'AI voice generation',
    'Enterprise AI automation',
    'Prompt engineering',
  ],
  hasOfferCatalog: {
    '@type': 'OfferCatalog',
    name: 'Nunnarivu.ai services',
    itemListElement: services.map((name) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name, provider: { '@id': ORG_ID } },
    })),
  },
};

const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: `${SITE_URL}/`,
  name: 'Nunnarivu.ai',
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
};

const crumbs = (...items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'] as [string, string], ...items].map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: `${SITE_URL}${path}`,
  })),
});

const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

export interface PrerenderPage {
  path: string;
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  jsonLd: object;
  lastmod?: string;
  images?: string[];
  video?: { title: string; description: string; thumbnail: string; url: string; seconds: number; published: string };
}

/** Pages rendered to static HTML at build time from the React app itself. */
const RAW_PAGES: PrerenderPage[] = [
  {
    path: '/',
    ...HOME_META,
    jsonLd: graph(organization, website, {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      isPartOf: { '@id': SITE_ID },
      mainEntity: ENTERPRISE_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    }),
  },
  {
    path: '/services',
    ...SERVICES_META,
    jsonLd: graph(organization, website, crumbs(['Services', '/services']), {
      '@type': 'ItemList',
      name: 'Nunnarivu.ai services',
      itemListElement: SERVICE_PAGES.map((s, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: s.name,
        url: `${SITE_URL}/services/${s.slug}`,
      })),
    }),
  },
  ...SERVICE_PAGES.map((s) => {
    const meta = serviceMeta(s);
    return {
      path: `/services/${s.slug}`,
      ...meta,
      jsonLd: graph(
        organization,
        website,
        crumbs(['Services', '/services'], [s.name, `/services/${s.slug}`]),
        {
          '@type': 'Service',
          '@id': `${meta.canonical}#service`,
          name: s.name,
          serviceType: s.contactService,
          description: s.answer,
          url: meta.canonical,
          image: meta.ogImage,
          provider: { '@id': ORG_ID },
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: `${s.name} deliverables`,
            itemListElement: s.deliverables.map((name) => ({
              '@type': 'Offer',
              itemOffered: { '@type': 'Service', name },
            })),
          },
        },
        {
          '@type': 'FAQPage',
          '@id': `${meta.canonical}#faq`,
          mainEntity: s.faqs.map((f) => ({
            '@type': 'Question',
            name: f.question,
            acceptedAnswer: { '@type': 'Answer', text: f.answer },
          })),
        }
      ),
    };
  }),
  {
    path: '/about',
    ...ABOUT_META,
    jsonLd: graph(organization, website, crumbs(['About', '/about']), {
      '@type': 'AboutPage',
      url: ABOUT_META.canonical,
      name: ABOUT_META.title,
      description: ABOUT_META.description,
      mainEntity: { '@id': ORG_ID },
    }),
  },
  {
    path: '/careers',
    ...CAREERS_META,
    jsonLd: graph(organization, website, crumbs(['Careers', '/careers']), {
      '@type': 'ItemList',
      name: 'Roles at Nunnarivu.ai',
      itemListElement: CAREER_ROLES.map((r, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: r.title,
        description: r.summary,
        url: `${SITE_URL}/careers/${r.id}`,
      })),
    }),
  },
  ...CAREER_ROLES.map((r) => ({
    path: `/careers/${r.id}`,
    ...careerRoleMeta(r),
    jsonLd: graph(
      organization,
      website,
      crumbs(['Careers', '/careers'], [r.title, `/careers/${r.id}`]),
      {
        '@type': 'JobPosting',
        title: r.title,
        description: `<p>${r.summary}</p><p>What you will do:</p><ul>${r.work.map((w) => `<li>${w}</li>`).join('')}</ul><p>Send us: ${r.bring}</p><p>${JOB_TERMS.facts.map(([k, v]) => `${k}: ${v}`).join('. ')}.</p>`,
        datePosted: JOB_TERMS.datePosted,
        employmentType: 'INTERN',
        directApply: false,
        identifier: { '@type': 'PropertyValue', name: 'Nunnarivu.ai', value: r.id },
        hiringOrganization: {
          '@type': 'Organization',
          name: 'Nunnarivu.ai',
          sameAs: `${SITE_URL}/`,
          logo: LOGO,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            streetAddress: '2nd Floor, Oorvasi Theatre Complex, Annasilai, Chinthamani',
            addressLocality: 'Tiruchirappalli',
            addressRegion: 'Tamil Nadu',
            postalCode: '620002',
            addressCountry: 'IN',
          },
        },
        url: `${SITE_URL}/careers/${r.id}`,
      }
    ),
  })),
  {
    path: '/academy',
    ...ACADEMY_META,
    jsonLd: graph(organization, website, crumbs(['Academy', '/academy']), {
      '@type': 'ItemList',
      name: 'Nunnarivu.ai Academy tracks',
      itemListElement: ACADEMY_TRACKS.map((t, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: {
          '@type': 'Course',
          name: t.title,
          description: t.summary,
          url: `${SITE_URL}/academy#${t.id}`,
          teaches: t.topics,
          provider: { '@id': ORG_ID },
        },
      })),
    }),
  },
  ...PORTFOLIO_CASE_STUDIES.map((c) => {
    const path = `/case-studies/${c.slug}`;
    const seconds = VIDEO_SECONDS[c.slug];
    const video =
      c.heroVideo && seconds
        ? {
            title: c.title,
            description: c.summary,
            thumbnail: absolute(c.heroImage),
            url: absolute(c.heroVideo),
            seconds,
            published: VIDEO_PUBLISHED,
          }
        : undefined;
    return {
      path,
      video,
      images: [...new Set([c.heroImage, ...c.gallery.filter((g) => g.type === 'image').map((g) => g.src)])].map(absolute),
      title: c.seoTitle,
      description: c.seoDescription,
      canonical: `${SITE_URL}${path}`,
      ogImage: `${SITE_URL}${c.heroImage}`,
      jsonLd: graph(organization, website, crumbs([c.title, path]), {
        '@type': 'CreativeWork',
        name: c.title,
        headline: c.title,
        description: c.overview,
        abstract: c.summary,
        genre: c.category,
        copyrightYear: c.year,
        image: `${SITE_URL}${c.heroImage}`,
        url: `${SITE_URL}${path}`,
        creator: { '@id': ORG_ID },
        mainEntityOfPage: `${SITE_URL}${path}`,
      }, ...(video
        ? [
            {
              '@type': 'VideoObject',
              '@id': `${SITE_URL}${path}#video`,
              name: video.title,
              description: video.description,
              thumbnailUrl: [video.thumbnail],
              uploadDate: video.published,
              duration: isoDuration(video.seconds),
              contentUrl: video.url,
              publisher: { '@id': ORG_ID },
            },
          ]
        : [])),
    };
  }),
];

export const PAGES: PrerenderPage[] = RAW_PAGES.map((p) => ({ lastmod: CONTENT_UPDATED, ...p }));

export interface BlogPost {
  slug: string;
  title: string;
  excerpt?: string;
  coverImage?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
  authorName?: string;
}

export function blogListJsonLd(posts: BlogPost[]) {
  return graph(organization, website, crumbs(['Blogs', '/blogs']), {
    '@type': 'Blog',
    name: 'Nunnarivu Journal',
    url: `${SITE_URL}/blogs`,
    publisher: { '@id': ORG_ID },
    blogPost: posts.map((p) => ({
      '@type': 'BlogPosting',
      headline: p.title,
      url: `${SITE_URL}/blogs/${p.slug}`,
      datePublished: p.publishedAt || undefined,
    })),
  });
}

export function blogPostJsonLd(p: BlogPost) {
  const url = `${SITE_URL}/blogs/${p.slug}`;
  return graph(organization, website, crumbs(['Blogs', '/blogs'], [p.title, `/blogs/${p.slug}`]), {
    '@type': 'BlogPosting',
    headline: p.title,
    description: p.excerpt || undefined,
    image: p.coverImage || OG_COVER,
    url,
    mainEntityOfPage: url,
    datePublished: p.publishedAt || undefined,
    dateModified: p.updatedAt || p.publishedAt || undefined,
    author: p.authorName && !/^admin$/i.test(p.authorName) ? { '@type': 'Person', name: p.authorName } : { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
  });
}

export function buildLlms(posts: BlogPost[]) {
  const link = (t: string, p: string, d?: string) => `- [${t}](${SITE_URL}${p})${d ? `: ${d}` : ''}`;
  const head = ['# Nunnarivu.ai', '', `> ${ORG_SUMMARY}`, ''];
  const contact = [
    '## Contact',
    '',
    `- Enquiry form: ${SITE_URL}/#enterprise-contact (required: first name, last name, company name, business email, interested service, message)`,
    `- Email: ${email} or ${secondaryEmail}`,
    `- WhatsApp: ${social.whatsapp}`,
    '- India office: 2nd Floor, Oorvasi Theatre Complex, Annasilai, Chinthamani, Thiruchi (Trichy, Tiruchirappalli), Tamil Nadu',
    '- UK office: Withington Works, Burton Road, Withington, Manchester M20 3EB',
    '',
  ];
  const blog = posts.length
    ? ['## Blog', '', ...posts.map((p) => link(p.title, `/blogs/${p.slug}`, p.excerpt)), '']
    : ['## Blog', '', link('Nunnarivu Journal', '/blogs', BLOG_META.description), ''];

  const short = [
    ...head,
    '## Main pages',
    '',
    link('Home', '/', 'Services, workflow, security practices, FAQ and enquiry form'),
    link('Services', '/services', SERVICES_META.description),
    link('About', '/about', ABOUT_META.description),
    link('Careers', '/careers', CAREERS_META.description),
    link('Academy', '/academy', ACADEMY_META.description),
    link('Blog', '/blogs', BLOG_META.description),
    `- [RSS feed](${SITE_URL}/rss.xml): Latest blog posts`,
    link('Full text for AI assistants', '/llms-full.txt', 'FAQ, academy tracks and case studies in one file'),
    '',
    '## Services',
    '',
    ...SERVICE_PAGES.map((s) => link(s.name, `/services/${s.slug}`, s.metaDescription)),
    link('AI Training', '/academy', ACADEMY_META.description),
    '',
    '## Case studies',
    '',
    ...PORTFOLIO_CASE_STUDIES.map((c) => link(c.title, `/case-studies/${c.slug}`, c.summary)),
    '',
    ...blog,
    ...contact,
  ].join('\n');

  const full = [
    ...head,
    `Founder: ${ABOUT_FOUNDER.name}, ${ABOUT_FOUNDER.role}. Nunnarivu (நுண்ணறிவு) is the Tamil word for intelligence.`,
    '',
    '## Services',
    '',
    ...SERVICE_PAGES.flatMap((s) => [
      `### ${s.name}`,
      '',
      `${SITE_URL}/services/${s.slug}`,
      '',
      s.answer,
      '',
      ...s.deliverables.map((d) => `- ${d}`),
      '',
      ...s.faqs.flatMap((f) => [`Q: ${f.question}`, `A: ${f.answer}`, '']),
    ]),
    '',
    '## Frequently asked questions',
    '',
    ...ENTERPRISE_FAQS.flatMap((f) => [`### ${f.question}`, '', f.answer, '']),
    '## Careers',
    '',
    `${JOB_TERMS.facts.map(([k, v]) => `${k}: ${v}`).join('. ')}.`,
    '',
    ...CAREER_GROUPS.flatMap((g) => g.roles.map((r) => `- ${r.title}: ${r.summary}`)),
    '',
    '## Academy tracks',
    '',
    ...ACADEMY_TRACKS.flatMap((t) => [`### ${t.title}`, '', t.summary, '', ...t.topics.map((x) => `- ${x}`), '']),
    '## Case studies',
    '',
    ...PORTFOLIO_CASE_STUDIES.flatMap((c) => [
      `### ${c.title}`,
      '',
      `${SITE_URL}/case-studies/${c.slug}`,
      '',
      c.overview,
      '',
      `Challenge: ${c.problem}`,
      '',
      `Approach: ${c.creativeStrategy}`,
      '',
      'Deliverables:',
      ...c.deliverables.map((x) => `- ${x}`),
      '',
    ]),
    ...blog,
    ...contact,
  ].join('\n');

  return { short, full };
}
