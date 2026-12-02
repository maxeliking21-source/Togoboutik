'use client';
import { useCallback, useEffect, useState } from 'react';
import {
  supabase, VILLES, CATEGORIES, OFFRES, STATUTS, SUIVANT, PAIEMENTS,
  fcfa, normTel, fakeEmail, slugify, waLink, uploadPhoto, genererDescription, messageErreur, siteUrl,
} from '../lib';
import { Aide, useSupport } from './aide';

// Navigation interne par #adresse : tout l'espace vendeur tient sur une seule page (/espace)
const LIENS = { '/connexion': '#connexion', '/inscription': '#inscription', '/dashboard': '#dashboard', '/admin': '#admin', '/boutiques': '#boutiques' };
function nav(p) {
  if (LIENS[p]) { window.location.hash = LIENS[p]; } else { window.location.href = p; }
}
const ROUTER = { push: nav, replace: nav };
function useRouter() { return ROUTER; }
function Link({ href, ...p }) {
  return <a href={LIENS[href] ? '/espace' + LIENS[href] : href} {...p} />;
}

// Logo de la boutique (ou initiale du nom s'il n'y a pas de logo)
function LogoBoutique({ shop, taille = 'h-10 w-10' }) {
  return shop.logo_url ? (
    <img src={shop.logo_url} alt="" className={`${taille} shrink-0 rounded-full object-cover`} />
  ) : (
    <div className={`${taille} flex shrink-0 items-center justify-center rounded-full bg-wa font-extrabold text-white`}>
      {(shop.nom_boutique || '?')[0].toUpperCase()}
    </div>
  );
}

function Inscription() {
  const router = useRouter();
  const [f, setF] = useState({ nom: '', tel: '', mdp: '', boutique: '', ville: 'Lomé', desc: '' });
  const [logo, setLogo] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const slugApercu = slugify(f.boutique);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const tel = normTel(f.tel);
    if (f.nom.trim().length < 2) return setErr('Écris ton nom complet.');
    if (!tel) return setErr('Numéro invalide. Écris les 8 chiffres, ex : 90 12 34 56.');
    if (f.mdp.length < 6) return setErr('Le mot de passe doit avoir au moins 6 caractères.');
    if (f.boutique.trim().length < 2) return setErr('Écris le nom de ta boutique.');

    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: fakeEmail(tel),
        password: f.mdp,
        options: { data: { nom_complet: f.nom.trim(), telephone: tel, ville: f.ville } },
      });
      if (error) throw error;
      if (!data.session) throw new Error('Confirmation email active : désactive-la dans Supabase (voir le guide).');
      const uid = data.user.id;

      let logo_url = null;
      if (logo) {
        try { logo_url = await uploadPhoto(logo, uid); } catch (_) { /* le logo est optionnel */ }
      }

      let slug = slugify(f.boutique);
      let shop = null;
      for (let i = 0; i < 4 && !shop; i++) {
        const { data: s, error: e2 } = await supabase
          .from('shops')
          .insert({
            user_id: uid,
            nom_boutique: f.boutique.trim(),
            slug,
            description: f.desc.trim() || null,
            logo_url,
            ville: f.ville,
            whatsapp_number: tel,
          })
          .select()
          .single();
        if (!e2) shop = s;
        else if (e2.code === '23505') slug = `${slugify(f.boutique)}-${Math.floor(100 + Math.random() * 900)}`;
        else throw e2;
      }
      if (!shop) throw new Error('slug');

      // Zones de livraison de départ (modifiables ensuite)
      await supabase.from('delivery_zones').insert([
        { shop_id: shop.id, nom: `${f.ville} Centre`, prix: 1000 },
        { shop_id: shop.id, nom: `${f.ville} Autres quartiers`, prix: 1500 },
      ]);

      router.push('/dashboard');
    } catch (e2) {
      setErr(messageErreur(e2) + (e2.message && e2.message.includes('Confirmation') ? ' ' + e2.message : ''));
      setBusy(false);
    }
  }

  return (
    <main className="px-4 py-6">
      <Link href="/" className="text-lg font-bold text-gray-600">← Retour</Link>
      <h1 className="mt-3 text-3xl font-extrabold">Créer ma boutique</h1>
      <p className="mb-5 text-gray-700">C’est gratuit et ça prend 2 minutes.</p>

      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Nom complet</label>
          <input className="input" value={f.nom} onChange={set('nom')} autoComplete="name" placeholder="Ex : Afi Mensah" />
        </div>
        <div>
          <label className="label">Numéro WhatsApp (+228)</label>
          <div className="flex gap-2">
            <span className="flex items-center rounded-2xl bg-gray-100 px-4 text-lg font-bold">+228</span>
            <input className="input" inputMode="tel" value={f.tel} onChange={set('tel')} autoComplete="tel" placeholder="90 12 34 56" />
          </div>
        </div>
        <div>
          <label className="label">Mot de passe</label>
          <input className="input" type="password" value={f.mdp} onChange={set('mdp')} autoComplete="new-password" placeholder="Au moins 6 caractères" />
        </div>
        <div>
          <label className="label">Nom de ta boutique</label>
          <input className="input" value={f.boutique} onChange={set('boutique')} placeholder="Ex : Mama Boutique" />
          {slugApercu && (
            <p className="mt-1 text-sm text-gray-600">
              Ton lien : <b>{siteUrl().replace(/^https?:\/\//, '')}/b/{slugApercu}</b>
            </p>
          )}
        </div>
        <div>
          <label className="label">Ville</label>
          <select className="input" value={f.ville} onChange={set('ville')}>
            {VILLES.map((v) => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Description (facultatif)</label>
          <textarea className="input" rows={3} value={f.desc} onChange={set('desc')} placeholder="Ex : Vêtements et chaussures, livraison partout au Togo." />
        </div>
        <div>
          <label className="label">Logo (facultatif)</label>
          <input type="file" accept="image/*" onChange={(e) => setLogo(e.target.files[0] || null)} className="w-full text-base" />
        </div>

        {err && <p className="err">{err}</p>}
        <button className="btn-green" disabled={busy}>{busy ? 'Création…' : 'Créer ma boutique'}</button>
        <p className="text-center text-base">
          Déjà un compte ? <Link href="/connexion" className="font-bold text-wa-dark underline">Connexion</Link>
        </p>
      </form>
    </main>
  );
}

function Connexion() {
  const router = useRouter();
  const [tel, setTel] = useState('');
  const [mdp, setMdp] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr('');
    const t = normTel(tel);
    if (!t) return setErr('Numéro invalide. Écris les 8 chiffres.');
    setBusy(true);
    const { data: auth, error } = await supabase.auth.signInWithPassword({ email: fakeEmail(t), password: mdp });
    if (error) {
      setErr(messageErreur(error));
      setBusy(false);
      return;
    }
    const { data: u } = await supabase.from('users').select('role').eq('id', auth.user.id).maybeSingle();
    router.push(u && u.role === 'super_admin' ? '/admin' : '/dashboard');
  }

  return (
    <main className="px-4 py-6">
      <Link href="/" className="text-lg font-bold text-gray-600">← Retour</Link>
      <h1 className="mb-5 mt-3 text-3xl font-extrabold">Connexion</h1>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Numéro WhatsApp (+228)</label>
          <div className="flex gap-2">
            <span className="flex items-center rounded-2xl bg-gray-100 px-4 text-lg font-bold">+228</span>
            <input className="input" inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder="90 12 34 56" />
          </div>
        </div>
        <div>
          <label className="label">Mot de passe</label>
          <input className="input" type="password" value={mdp} onChange={(e) => setMdp(e.target.value)} />
        </div>
        {err && <p className="err">{err}</p>}
        <button className="btn-green" disabled={busy}>{busy ? 'Connexion…' : 'Me connecter'}</button>
        <p className="text-center text-base">
          Pas de compte ? <Link href="/inscription" className="font-bold text-wa-dark underline">Créer ma boutique</Link>
        </p>
      </form>
    </main>
  );
}

function Boutiques() {
  const [shops, setShops] = useState(null);
  const [ville, setVille] = useState('');

  useEffect(() => {
    supabase
      .from('shops')
      .select('id, nom_boutique, slug, logo_url, ville, description')
      .eq('statut', 'actif')
      .order('created_at', { ascending: false })
      .limit(60)
      .then(({ data }) => setShops(data || []));
  }, []);

  const liste = (shops || []).filter((s) => !ville || s.ville === ville);

  return (
    <main className="px-4 py-6">
      <Link href="/" className="text-lg font-bold text-gray-600">← Accueil</Link>
      <h1 className="mb-4 mt-3 text-3xl font-extrabold">Les boutiques</h1>
      <select className="input mb-4" value={ville} onChange={(e) => setVille(e.target.value)}>
        <option value="">Toutes les villes</option>
        {VILLES.map((v) => <option key={v}>{v}</option>)}
      </select>

      {shops === null && <p className="text-gray-600">Chargement…</p>}
      {shops && liste.length === 0 && <p className="text-gray-600">Aucune boutique pour le moment.</p>}

      <div className="space-y-3">
        {liste.map((s) => (
          <Link key={s.id} href={`/b/${s.slug}`} className="card flex items-center gap-3">
            {s.logo_url ? (
              <img src={s.logo_url} alt="" loading="lazy" className="h-14 w-14 rounded-full object-cover" />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-wa text-2xl font-extrabold text-white">
                {s.nom_boutique[0]?.toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xl font-bold">{s.nom_boutique}</p>
              <p className="text-gray-600">{s.ville}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}

function ProductForm({ shop, uid, produit, onClose, onSaved }) {
  const edition = !!produit;
  const [f, setF] = useState({
    nom: produit?.nom || '',
    prix: produit?.prix ?? '',
    ancien: produit?.ancien_prix ?? '',
    stock: produit?.stock ?? 1,
    categorie: produit?.categorie || 'Vêtements',
    description: produit?.description || '',
  });
  const [photoUrl, setPhotoUrl] = useState(produit?.photo_url || '');
  const [up, setUp] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function choisirPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUp(true);
    try {
      setPhotoUrl(await uploadPhoto(file, uid));
    } catch (_) {
      setErr("La photo n'a pas pu être envoyée. Réessaie.");
    }
    setUp(false);
  }

  async function enregistrer(e) {
    e.preventDefault();
    setErr('');
    const prix = parseInt(f.prix, 10);
    const ancien = f.ancien === '' ? null : parseInt(f.ancien, 10);
    const stock = parseInt(f.stock, 10);
    if (f.nom.trim().length < 2) return setErr('Écris le nom du produit.');
    if (!(prix >= 0)) return setErr('Écris le prix en FCFA.');
    if (ancien !== null && !(ancien >= 0)) return setErr('Ancien prix invalide.');
    if (!(stock >= 0)) return setErr('Écris le stock.');

    const row = {
      nom: f.nom.trim(),
      prix,
      ancien_prix: ancien,
      stock,
      categorie: f.categorie,
      description: f.description.trim() || null,
      photo_url: photoUrl || null,
      en_rupture: stock === 0,
    };
    setBusy(true);
    const { error } = edition
      ? await supabase.from('products').update(row).eq('id', produit.id)
      : await supabase.from('products').insert({ ...row, shop_id: shop.id });
    if (error) {
      setErr(messageErreur(error));
      setBusy(false);
      return;
    }
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto bg-white">
      <form onSubmit={enregistrer} className="mx-auto max-w-xl space-y-4 px-4 py-5">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">{edition ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
          <button type="button" onClick={onClose} className="text-lg font-bold text-gray-600">✕</button>
        </div>

        <div>
          <label className="label">Photo</label>
          <label className="flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50">
            {photoUrl ? <img src={photoUrl} alt="" className="h-full w-full object-cover" /> : <span className="text-lg font-bold text-gray-500">{up ? 'Envoi…' : '📷 Prendre / choisir une photo'}</span>}
            <input type="file" accept="image/*" onChange={choisirPhoto} className="hidden" />
          </label>
          {photoUrl && <p className="mt-1 text-sm text-gray-600">{up ? 'Envoi…' : 'Touche la photo pour la changer.'}</p>}
        </div>

        <div>
          <label className="label">Nom du produit</label>
          <input className="input" value={f.nom} onChange={set('nom')} placeholder="Ex : Robe wax rouge" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Prix (FCFA)</label>
            <input className="input" inputMode="numeric" value={f.prix} onChange={set('prix')} placeholder="5000" />
          </div>
          <div>
            <label className="label">Ancien prix</label>
            <input className="input" inputMode="numeric" value={f.ancien} onChange={set('ancien')} placeholder="Facultatif" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Stock</label>
            <input className="input" inputMode="numeric" value={f.stock} onChange={set('stock')} />
          </div>
          <div>
            <label className="label">Catégorie</label>
            <select className="input" value={f.categorie} onChange={set('categorie')}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="label !mb-0">Description</label>
            <button
              type="button"
              onClick={() => setF({ ...f, description: genererDescription({ nom: f.nom, categorie: f.categorie, prix: f.prix, boutique: shop.nom_boutique }) })}
              className="btn-sm bg-orange-100 text-promo"
            >
              ✨ Générer description
            </button>
          </div>
          <textarea className="input" rows={6} value={f.description} onChange={set('description')} />
        </div>

        {err && <p className="err">{err}</p>}
        <button className="btn-green" disabled={busy || up}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button>
      </form>
    </div>
  );
}

function BoutiqueTab({ shop, uid, onShopChange }) {
  const [produits, setProduits] = useState([]);
  const [form, setForm] = useState(null); // null | 'new' | produit
  const [copie, setCopie] = useState(false);
  const plan = OFFRES[shop.abonnement];

  const charger = useCallback(async () => {
    const { data } = await supabase.from('products').select('*').eq('shop_id', shop.id).order('created_at', { ascending: false });
    setProduits(data || []);
  }, [shop.id]);
  useEffect(() => { charger(); }, [charger]);

  const lien = `${siteUrl()}/b/${shop.slug}`;
  const limiteAtteinte = produits.length >= plan.produits;

  async function copier() {
    try { await navigator.clipboard.writeText(lien); setCopie(true); setTimeout(() => setCopie(false), 2000); }
    catch (_) { window.prompt('Copie ce lien :', lien); }
  }

  async function basculerRupture(p) {
    await supabase.from('products').update({ en_rupture: !p.en_rupture, stock: p.en_rupture && p.stock === 0 ? 1 : p.stock }).eq('id', p.id);
    charger();
  }
  async function supprimer(p) {
    if (!confirm(`Supprimer "${p.nom}" ?`)) return;
    await supabase.from('products').delete().eq('id', p.id);
    charger();
  }

  return (
    <div className="space-y-4">
      <div className="card bg-green-50">
        <p className="font-bold">🔗 Ton lien à partager</p>
        <p className="break-all text-sm text-gray-700">{lien}</p>
        <div className="mt-3 flex gap-2">
          <button onClick={copier} className="btn-sm flex-1 bg-wa text-white">{copie ? '✓ Copié' : 'Copier le lien'}</button>
          <a href={`https://wa.me/?text=${encodeURIComponent(`Découvre ma boutique ${shop.nom_boutique} : ${lien}`)}`} target="_blank" rel="noreferrer" className="btn-sm flex-1 border-2 border-wa text-wa-dark">Partager WhatsApp</a>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-extrabold">Mes produits <span className="text-base text-gray-500">({produits.length}{plan.produits !== Infinity ? `/${plan.produits}` : ''})</span></h2>
      </div>

      {limiteAtteinte ? (
        <p className="err">Limite de {plan.produits} produits atteinte. Passe à une offre supérieure dans l’onglet Réglages (⭐ Mon abonnement).</p>
      ) : (
        <button className="btn-green" onClick={() => setForm('new')}>➕ Ajouter un produit</button>
      )}

      {produits.length === 0 && <p className="text-gray-600">Tu n’as pas encore de produits. Ajoute le premier !</p>}

      {produits.map((p) => (
        <div key={p.id} className="card flex gap-3">
          <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
            {p.photo_url && <img src={p.photo_url} alt="" loading="lazy" className="h-full w-full object-cover" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-lg font-bold">{p.nom}</p>
            <p className="font-extrabold">{fcfa(p.prix)} {p.ancien_prix > p.prix && <span className="text-sm font-bold text-promo line-through">{fcfa(p.ancien_prix)}</span>}</p>
            <p className="text-sm text-gray-600">Stock : {p.stock} {p.en_rupture && <b className="text-promo">· Rupture</b>}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => setForm(p)} className="btn-sm bg-gray-100 !px-3 !py-2">Modifier</button>
              <button onClick={() => basculerRupture(p)} className="btn-sm bg-orange-100 !px-3 !py-2 text-promo">{p.en_rupture ? 'Remettre' : 'Rupture'}</button>
              <button onClick={() => supprimer(p)} className="btn-sm bg-red-50 !px-3 !py-2 text-red-700">Supprimer</button>
            </div>
          </div>
        </div>
      ))}

      {form && (
        <ProductForm
          shop={shop}
          uid={uid}
          produit={form === 'new' ? null : form}
          onClose={() => setForm(null)}
          onSaved={() => { setForm(null); charger(); }}
        />
      )}
    </div>
  );
}

function Reglages({ shop, uid, onShopChange, ouvrirAide, ouvrirAbo }) {
  const payant = shop.abonnement !== 'gratuit';
  return (
    <div className="space-y-3">
      <h2 className="text-2xl font-extrabold">Réglages</h2>
      <Section titre={payant ? '❓ Aide et guide d’utilisation' : '🔒 Aide et guide d’utilisation'} ouvert={ouvrirAide}>
        {payant ? (
          <Aide shop={shop} />
        ) : (
          <div className="space-y-2">
            <p className="font-bold">Le guide d’utilisation est réservé aux
