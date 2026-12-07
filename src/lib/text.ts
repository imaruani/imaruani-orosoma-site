import { getEntry } from 'astro:content';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export type Vars = Record<string, string>;

/** Remplace les variables {prix}, {prixBarre}, {lancement}, {livraison}, {delai} et {marque} définies dans les réglages du site. */
export const interpolate = (s: string, vars: Vars) =>
  s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k] : m));

/**
 * Prépare un texte éditable pour l'affichage (à utiliser avec set:html) :
 * échappe le HTML, remplace les variables et surligne les emplacements
 * « [À COMPLÉTER] » pour qu'ils restent bien visibles tant que l'équipe
 * n'a pas fourni la donnée.
 */
export const fmt = (s: string, vars: Vars) =>
  escape(interpolate(s, vars))
    .replace(/\[([^\]]+)\]/g, '<span class="placeholder">[$1]</span>')
    // *mot* : mot mis en avant, en rose
    .replace(/\*([^*]+)\*/g, '<em class="it">$1</em>');

/** Texte brut (attributs alt, meta…), sans balisage. */
export const plain = (s: string, vars: Vars) => interpolate(s, vars).replace(/\*([^*]+)\*/g, '$1');

/** Découpe un texte multi-paragraphes (lignes vides) en paragraphes. */
export const paragraphs = (s: string) => s.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

export async function loadSite() {
  const settingsEntry = await getEntry('settings', 'settings');
  const homeEntry = await getEntry('home', 'home');
  if (!settingsEntry || !homeEntry) throw new Error('Contenu du site introuvable dans src/content/site/');
  const settings = settingsEntry.data;
  const vars: Vars = {
    prix: settings.price,
    prixBarre: settings.priceOld,
    lancement: settings.launchDate,
    livraison: settings.shipDate,
    delai: settings.resultsDelay,
    marque: settings.brand,
  };
  return { settings, home: homeEntry.data, vars };
}
