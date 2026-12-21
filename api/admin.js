// Espace admin : vérifie le mot de passe puis enregistre les modifications dans le dépôt GitHub.
// Variables à définir dans Vercel (Settings → Environment Variables) :
//   ADMIN_MOT_DE_PASSE (ou ADMIN_PASSWORD) : le mot de passe de l'espace admin
//   GITHUB_JETON (ou GITHUB_TOKEN) : clé GitHub « fine-grained » limitée au dépôt, permission Contents : Read and write
const crypto = require('crypto');

const DEPOT = process.env.GITHUB_DEPOT || 'EstherK2025/nadreydivinebeauty';
const BRANCHE = process.env.GITHUB_BRANCHE || 'main';
const API = 'https://api.github.com';
// Noms acceptés pour les variables (français ou anglais)
const MOT_DE_PASSE = () => process.env.ADMIN_MOT_DE_PASSE || process.env.ADMIN_PASSWORD || '';
const JETON = () => process.env.GITHUB_JETON || process.env.GITHUB_TOKEN || '';
const CHEMIN_PHOTO = /^images\/galerie\/[a-z0-9-]{3,60}\.jpg$/;

// Limite les essais de mot de passe (par instance) : 8 échecs par quart d'heure et par adresse.
const echecs = new Map();
const bloque = ip => { const e = echecs.get(ip); return e && e.n >= 8 && Date.now() - e.t < 15 * 60e3; };
const noterEchec = ip => { const e = echecs.get(ip); echecs.set(ip, e && Date.now() - e.t < 15 * 60e3 ? { n: e.n + 1, t: e.t } : { n: 1, t: Date.now() }); };

function motDePasseValide(donne) {
  const attendu = MOT_DE_PASSE();
  const a = crypto.createHash('sha256').update(String(donne || '')).digest();
  const b = crypto.createHash('sha256').update(attendu).digest();
  return attendu.length > 0 && crypto.timingSafeEqual(a, b);
}

async function gh(chemin, opts = {}) {
  const r = await fetch(API + chemin, {
    ...opts,
    headers: { Authorization: 'Bearer ' + JETON(), Accept: 'application/vnd.github+json', 'User-Agent': 'nadrey-admin', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
  });
  if (!r.ok) { const e = new Error('GitHub ' + r.status); e.statut = r.status; try { e.detail = (await r.json()).message; } catch (_) {} throw e; }
  return r.json();
}

function verifierDonnees(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.prestations) || !Array.isArray(d.galerie) || !d.contact || !d.couleurs) throw Object.assign(new Error('Données invalides'), { code: 400 });
  const json = JSON.stringify(d, null, 2) + '\n';
  if (json.length > 200e3) throw Object.assign(new Error('Données trop volumineuses'), { code: 400 });
  return json;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erreur: 'Méthode non autorisée' });
  if (!MOT_DE_PASSE() || !JETON()) return res.status(503).json({ erreur: 'non-configure' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'inconnu';
  if (bloque(ip)) return res.status(429).json({ erreur: 'Trop d\'essais. Réessayez dans 15 minutes.' });
  const corps = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (!motDePasseValide(corps.motDePasse)) { noterEchec(ip); return res.status(401).json({ erreur: 'Mot de passe incorrect.' }); }
  echecs.delete(ip);

  try {
    switch (corps.action) {
      case 'connexion':
      case 'lire': {
        const f = await gh(`/repos/${DEPOT}/contents/donnees.json?ref=${BRANCHE}`);
        const donnees = JSON.parse(Buffer.from(f.content, 'base64').toString('utf8'));
        return res.status(200).json({ donnees });
      }
      case 'photo': {
        // Envoie une photo (JPEG en base64) et renvoie l'identifiant du fichier pour la publication
        const { chemin, base64 } = corps;
        if (!CHEMIN_PHOTO.test(chemin || '') || typeof base64 !== 'string') return res.status(400).json({ erreur: 'Photo invalide' });
        const octets = Buffer.from(base64, 'base64');
        if (octets.length > 3e6 || octets[0] !== 0xff || octets[1] !== 0xd8) return res.status(400).json({ erreur: 'Photo invalide (JPEG de 3 Mo maximum)' });
        const blob = await gh(`/repos/${DEPOT}/git/blobs`, { method: 'POST', body: JSON.stringify({ content: base64, encoding: 'base64' }) });
        return res.status(200).json({ sha: blob.sha });
      }
      case 'publier': {
        // Un seul enregistrement (commit) : donnees.json + les photos envoyées juste avant
        const json = verifierDonnees(corps.donnees);
        const photos = Array.isArray(corps.photos) ? corps.photos : [];
        if (photos.length > 40 || photos.some(p => !CHEMIN_PHOTO.test(p.chemin || '') || !/^[0-9a-f]{40}$/.test(p.sha || ''))) return res.status(400).json({ erreur: 'Liste de photos invalide' });
        const ref = await gh(`/repos/${DEPOT}/git/ref/heads/${BRANCHE}`);
        const parent = await gh(`/repos/${DEPOT}/git/commits/${ref.object.sha}`);
        const arbre = await gh(`/repos/${DEPOT}/git/trees`, { method: 'POST', body: JSON.stringify({
          base_tree: parent.tree.sha,
          tree: [{ path: 'donnees.json', mode: '100644', type: 'blob', content: json }, ...photos.map(p => ({ path: p.chemin, mode: '100644', type: 'blob', sha: p.sha }))],
        }) });
        const message = 'Admin : mise à jour du site' + (photos.length ? ` (${photos.length} photo${photos.length > 1 ? 's' : ''})` : '');
        const commit = await gh(`/repos/${DEPOT}/git/commits`, { method: 'POST', body: JSON.stringify({ message, tree: arbre.sha, parents: [ref.object.sha] }) });
        await gh(`/repos/${DEPOT}/git/refs/heads/${BRANCHE}`, { method: 'PATCH', body: JSON.stringify({ sha: commit.sha }) });
        return res.status(200).json({ ok: true });
      }
      default:
        return res.status(400).json({ erreur: 'Action inconnue' });
    }
  } catch (e) {
    if (e.code === 400) return res.status(400).json({ erreur: e.message });
    const cle = e.statut === 401 || e.statut === 403 || e.statut === 404;
    return res.status(502).json({ erreur: cle ? 'cle-github' : 'Erreur GitHub' + (e.detail ? ' : ' + e.detail : '') });
  }
};
