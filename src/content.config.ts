import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Tout le contenu éditable du site vit dans src/content/.
 * Les fichiers sont modifiés par l'équipe via Decap CMS (/admin) :
 * voir public/admin/config.yml, qui doit rester aligné avec ces schémas.
 *
 * Convention : un texte entre crochets, par ex. « [DÉLAI] », est un
 * emplacement en attente d'une donnée de l'équipe. Il est affiché tel quel,
 * surligné, pour rester visible.
 */

const cta = z.object({ label: z.string(), href: z.string() });
// Icône facultative (voir src/components/Icon.astro pour la liste des noms).
const icon = z.string().default('');
const stat = z.object({ value: z.string(), label: z.string(), text: z.string().default(''), icon });
const point = z.object({ title: z.string(), text: z.string(), icon, source: z.string().default(''), sourceUrl: z.string().default('') });

// Les champs image facultatifs : Decap écrit « "" » quand l'image est retirée.
const optionalImage = (image: any) => z.union([image(), z.literal('')]).optional();

const settings = defineCollection({
  loader: glob({ pattern: 'settings.json', base: './src/content/site' }),
  schema: z.object({
    brand: z.string(),
    baseline: z.string(),
    seoTitle: z.string(),
    seoDescription: z.string(),
    price: z.string(),
    priceOld: z.string().default(''),
    priceNote: z.string().default(''),
    launchDate: z.string(),
    shipDate: z.string(),
    resultsDelay: z.string(),
    contactEmail: z.string(),
    instagramUrl: z.string(),
    linkedinUrl: z.string(),
    copyright: z.string().default(''),
    disclaimer: z.string(),
    nav: z.array(cta),
    headerCta: cta,
  }),
});

const home = defineCollection({
  loader: glob({ pattern: 'home.json', base: './src/content/site' }),
  schema: ({ image }) =>
    z.object({
      hero: z.object({
        title: z.string(),
        tagline: z.string(),
        text: z.string(),
        priceLabel: z.string().default(''),
        // Exemple de score affiché dans la jauge du hero (toujours présenté comme un exemple)
        scoreExample: z.number().min(0).max(100).default(72),
        scoreLabel: z.string().default(''),
        primaryCta: cta,
        secondaryCta: cta,
        carouselLabel: z.string(),
        marquee: z.array(z.string()).default([]),
        slides: z
          .array(
            z.object({
              label: z.string(),
              alt: z.string(),
              image: optionalImage(image),
              // Visuel affiché tant qu'aucune photo n'est fournie.
              mockup: z.enum(['photo', 'kit', 'app', 'bathroom', 'sample']).default('photo'),
              photoNote: z.string().default(''),
              kitLines: z.array(z.string()).default([]),
              app: z
                .object({
                  title: z.string(),
                  status: z.string(),
                  hint: z.string(),
                  indicators: z.array(z.object({ name: z.string(), level: z.string() })),
                  cta: z.string(),
                })
                .optional(),
            }),
          )
          .min(1),
      }),
      keyPoints: z.array(stat),
      oralHealth: z.object({
        title: z.string(),
        intro: z.string(),
        didYouKnowTitle: z.string(),
        didYouKnow: z.array(point).min(1),
        whyTitle: z.string(),
        why: z.array(point),
        note: z.string().default(''),
        noteUrl: z.string().default(''),
      }),
      product: z.object({
        eyebrow: z.string().default(''),
        name: z.string(),
        subtitle: z.string(),
        description: z.string(),
        image: optionalImage(image),
        imageAlt: z.string(),
        imageLabel: z.string(),
        priceLabel: z.string().default(''),
        cta,
        pilotNote: z.string(),
        highlights: z.array(stat),
        includedTitle: z.string(),
        included: z.array(z.string()),
      }),
      score: z
        .object({
          eyebrow: z.string().default(''),
          title: z.string(),
          text: z.string(),
          note: z.string().default(''),
          axes: z.array(z.string()).default([]),
          levels: z.array(z.object({ range: z.string(), label: z.string(), text: z.string(), example: z.number().min(0).max(100), axisLevels: z.array(z.string()).default([]) })).min(1),
        })
        .optional(),
      journey: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string().default(''),
        steps: z.array(z.object({ title: z.string(), text: z.string(), time: z.string() })),
        cta,
        appScreen: z.object({
          title: z.string(),
          status: z.string(),
          rows: z.array(z.object({ label: z.string(), state: z.string(), done: z.boolean().default(false) })),
          note: z.string().default(''),
        }),
      }),
      science: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        expert: z.object({
          name: z.string(),
          role: z.string(),
          specialty: z.string(),
          bio: z.string(),
          photo: optionalImage(image),
          photoAlt: z.string(),
        }),
        points: z.array(point),
      }),
      manifesto: z
        .object({
          eyebrow: z.string().default(''),
          text: z.string(),
          highlight: z.array(z.string()).default([]),
          reasonsTitle: z.string().default(''),
          reasons: z.array(point).default([]),
        })
        .optional(),
      medical: z
        .object({
          title: z.string(),
          intro: z.string(),
          points: z.array(z.object({ title: z.string(), text: z.string() })),
          tester: z.string().default(''),
          note: z.string().default(''),
        })
        .optional(),
      signs: z
        .object({
          title: z.string(),
          intro: z.string(),
          note: z.string().default(''),
          cta: cta.optional(),
          items: z.array(z.object({ question: z.string(), answer: z.string() })),
        })
        .optional(),
      faq: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        items: z.array(z.object({ question: z.string(), answer: z.string() })),
        contactText: z.string(),
        contactLabel: z.string(),
      }),
      waitlist: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        text: z.string(),
        emailLabel: z.string(),
        emailPlaceholder: z.string(),
        consentText: z.string(),
        consentLinkLabel: z.string(),
        submitLabel: z.string(),
        sendingLabel: z.string(),
        successTitle: z.string(),
        successText: z.string(),
        errorEmail: z.string(),
        errorConsent: z.string(),
        errorNetwork: z.string(),
        errorRateLimit: z.string(),
        note: z.string().default(''),
      }),
    }),
});

const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/legal' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updated: z.string(),
    draft: z.boolean().default(true),
  }),
});

/**
 * Pages secondaires (Le test, Comment ça marche, Notre approche, Notre science, À propos).
 * Chaque page est une suite de blocs, réorganisables dans le CMS.
 */
const block = (image: any) =>
  z.discriminatedUnion('type', [
    z.object({
      type: z.literal('split'),
      title: z.string(),
      text: z.string(),
      reverse: z.boolean().default(false),
      images: z.array(z.object({ image: optionalImage(image), label: z.string(), alt: z.string().default('') })).default([]),
      link: cta.optional(),
    }),
    z.object({
      type: z.literal('cards'),
      title: z.string().default(''),
      intro: z.string().default(''),
      highlight: z.number().default(-1),
      items: z.array(z.object({ title: z.string(), text: z.string(), href: z.string().default(''), linkLabel: z.string().default('') })),
    }),
    z.object({
      type: z.literal('steps'),
      title: z.string().default(''),
      items: z.array(z.object({ title: z.string(), text: z.string() })),
    }),
    z.object({
      type: z.literal('cta'),
      title: z.string(),
      text: z.string().default(''),
      button: cta,
      secondary: cta.optional(),
    }),
    z.object({
      type: z.literal('section'),
      // Réutilise une section de la page d'accueil
      name: z.enum(['product', 'signs', 'score', 'journey', 'science', 'faq', 'waitlist', 'reasons', 'kpis']),
    }),
  ]);

const pages = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/pages' }),
  schema: ({ image }) =>
    z.object({
      // false : la page n'est pas générée (site en une seule page pour le moment)
      published: z.boolean().default(false),
      order: z.number().default(0),
      navLabel: z.string(),
      seoTitle: z.string(),
      seoDescription: z.string(),
      hero: z.object({ eyebrow: z.string().default(''), title: z.string(), text: z.string(), cta: cta.optional() }),
      blocks: z.array(block(image)),
    }),
});

export const collections = { settings, home, legal, pages };
