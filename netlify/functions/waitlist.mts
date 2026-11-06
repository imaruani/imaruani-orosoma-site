/**
 * Netlify Function : inscription à la liste d'attente via Brevo (double opt-in).
 *
 * Variables d'environnement (à définir dans Netlify > Site configuration > Environment variables) :
 *   BREVO_API_KEY          clé API Brevo (jamais dans le code client)
 *   BREVO_LIST_ID          identifiant de la liste « liste d'attente pilote »
 *   BREVO_DOI_TEMPLATE_ID  identifiant du modèle d'e-mail de double opt-in
 *   BREVO_REDIRECT_URL     page affichée après le clic de confirmation
 *
 * Anti-spam : champ piège « website », limitation de fréquence par IP
 * (règle Netlify ci-dessous + garde-fou en mémoire), contrôle de l'origine.
 * Aucune donnée de santé n'est collectée : seulement l'adresse e-mail.
 */
import type { Config, Context } from '@netlify/functions';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const BREVO_DOI_URL = 'https://api.brevo.com/v3/contacts/doubleOptinConfirmation';

// Garde-fou en mémoire (par instance) en complément de la règle Netlify.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** Réponse pour un envoi sans JavaScript (formulaire HTML classique). */
const htmlRedirect = (location: string) => new Response(null, { status: 303, headers: { Location: location } });

async function readBody(req: Request): Promise<{ data: Record<string, string>; isJson: boolean }> {
  const type = req.headers.get('content-type') ?? '';
  if (type.includes('application/json')) {
    const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    return {
      isJson: true,
      data: {
        email: typeof raw.email === 'string' ? raw.email : '',
        consent: raw.consent === true || raw.consent === 'yes' ? 'yes' : '',
        website: typeof raw.website === 'string' ? raw.website : '',
      },
    };
  }
  const form = await req.formData().catch(() => null);
  return {
    isJson: false,
    data: {
      email: String(form?.get('email') ?? ''),
      consent: String(form?.get('consent') ?? ''),
      website: String(form?.get('website') ?? ''),
    },
  };
}

export default async (req: Request, context: Context) => {
  if (req.method !== 'POST') return json(405, { error: 'method_not_allowed' });

  // Contrôle d'origine : refuse les envois depuis un autre site.
  const origin = req.headers.get('origin');
  if (origin) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === new URL(req.url).host;
    } catch {
      sameHost = false;
    }
    if (!sameHost) return json(403, { error: 'forbidden' });
  }

  const { data, isJson } = await readBody(req);
  const fail = (status: number, error: string) =>
    isJson ? json(status, { error }) : htmlRedirect(`/inscription/erreur/?code=${error}`);

  // Champ piège rempli : on simule un succès sans rien transmettre.
  if (data.website) return isJson ? json(200, { ok: true }) : htmlRedirect('/inscription/merci/');

  if (rateLimited(context.ip || 'inconnu')) return fail(429, 'rate_limited');

  const email = data.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) return fail(400, 'invalid_email');
  if (data.consent !== 'yes') return fail(400, 'consent_required');

  const apiKey = Netlify.env.get('BREVO_API_KEY');
  const listId = Number(Netlify.env.get('BREVO_LIST_ID'));
  const templateId = Number(Netlify.env.get('BREVO_DOI_TEMPLATE_ID'));
  const redirectionUrl =
    Netlify.env.get('BREVO_REDIRECT_URL') || new URL('/inscription-confirmee/', req.url).toString();

  if (!apiKey || !listId || !templateId) {
    console.error('[waitlist] Configuration Brevo incomplète (BREVO_API_KEY, BREVO_LIST_ID, BREVO_DOI_TEMPLATE_ID).');
    return fail(503, 'not_configured');
  }

  try {
    const res = await fetch(BREVO_DOI_URL, {
      method: 'POST',
      headers: { 'api-key': apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email,
        includeListIds: [listId],
        templateId,
        redirectionUrl,
      }),
    });

    // 201 : contact créé ; 204 : contact déjà existant mis à jour.
    if (res.ok) return isJson ? json(200, { ok: true }) : htmlRedirect('/inscription/merci/');

    const detail = await res.text().catch(() => '');
    // Le contact existe déjà : on répond succès pour ne pas révéler qui est inscrit.
    if (res.status === 400 && /duplicate/i.test(detail)) {
      return isJson ? json(200, { ok: true }) : htmlRedirect('/inscription/merci/');
    }
    console.error(`[waitlist] Erreur Brevo ${res.status}: ${detail.slice(0, 300)}`);
    return fail(502, 'provider_error');
  } catch (err) {
    console.error('[waitlist] Brevo injoignable', err);
    return fail(502, 'provider_unreachable');
  }
};

export const config: Config = {
  path: '/api/waitlist',
  method: 'POST',
  // Limitation de fréquence gérée par Netlify : 5 requêtes par minute et par IP.
  rateLimit: {
    windowLimit: 5,
    windowSize: 60,
    aggregateBy: ['ip', 'domain'],
  },
};
