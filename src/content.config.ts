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
const optionalCta = z.object({ label: z.string().default(''), href: z.string().default('') }).optional();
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
    // Bandeau d'annonce tout en haut de la page (vide = masqué)
    announcement: z.string().default(''),
    announcementHref: z.string().default(''),
    brandDescription: z.string().default(''),
    footerNav: z.array(cta).default([]),
    // false : avant le lancement (liste d'attente) ; true : section finale « Commander »
    launched: z.boolean().default(false),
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
        // Exemple de score affiché dans la jauge du hero (toujours présenté comme un exemple)
        scoreExample: z.number().min(0).max(100).default(54),
        scoreLabel: z.string().default(''),
        primaryCta: cta,
        secondaryCta: cta,
        reassurance: z.string().default(''),
        note: z.string().default(''),
        carouselLabel: z.string(),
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
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        stagesTitle: z.string().default(''),
        stages: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
        note: z.string().default(''),
        noteUrl: z.string().default(''),
      }),
      systemic: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        linkLabel: z.string().default(''),
        items: z.array(point),
        closing: z.string().default(''),
        note: z.string().default(''),
      }),
      signs: z
        .object({
          eyebrow: z.string().default(''),
          title: z.string(),
          intro: z.string().default(''),
          items: z.array(z.object({ question: z.string(), answer: z.string() })),
          noSymptomTitle: z.string().default(''),
          noSymptomText: z.string().default(''),
          cta: cta.optional(),
          note: z.string().default(''),
        })
        .optional(),
      microbiome: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        listTitle: z.string().default(''),
        list: z.array(z.string()).default([]),
      }),
      medical: z
        .object({
          eyebrow: z.string().default(''),
          title: z.string(),
          intro: z.string(),
          points: z.array(z.object({ title: z.string(), text: z.string() })),
          tester: z.string().default(''),
          // Bouton affiché seulement si un lien est renseigné
          cta: optionalCta,
          note: z.string().default(''),
        })
        .optional(),
      technology: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        steps: z.array(z.object({ title: z.string(), text: z.string() })),
        tags: z.string().default(''),
      }),
      product: z.object({
        eyebrow: z.string().default(''),
        name: z.string(),
        subtitle: z.string().default(''),
        description: z.string(),
        image: optionalImage(image),
        imageAlt: z.string(),
        imageLabel: z.string(),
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
          scoreTitle: z.string().default(''),
          scoreText: z.string().default(''),
          example: z.number().min(0).max(100).default(54),
          dimensionsTitle: z.string().default(''),
          dimensions: z.array(z.object({ title: z.string(), text: z.string(), level: z.string().default('') })),
          details: z.array(z.object({ title: z.string(), text: z.string(), image: optionalImage(image), placeholder: z.string().default('') })).default([]),
          cta: optionalCta,
          note: z.string().default(''),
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
      followup: z.object({
        eyebrow: z.string().default(''),
        title: z.string(),
        intro: z.string(),
        steps: z.array(z.object({ time: z.string().default(''), title: z.string(), text: z.string() })),
        image: optionalImage(image),
        placeholder: z.string().default(''),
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
        pointsTitle: z.string().default(''),
        points: z.array(point),
      }),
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
        priceNote: z.string().default(''),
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
      finalCta: z.object({
        title: z.string(),
        text: z.string(),
        offer: z.string().default(''),
        standard: z.string().default(''),
        cta,
        reassurance: z.string().default(''),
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
      name: z.enum(['product', 'signs', 'score', 'journey', 'science', 'faq', 'waitlist', 'kpis']),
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
