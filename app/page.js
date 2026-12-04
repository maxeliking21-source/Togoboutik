'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const ETAPES = [
  { n: '1', t: 'Crée ton compte', d: 'Ton nom, ton numéro WhatsApp et le nom de ta boutique. Pas besoin d’email.' },
  { n: '2', t: 'Ajoute tes produits', d: 'Prends une photo, mets le prix en FCFA. C’est tout.' },
  { n: '3', t: 'Partage ton lien', d: 'Envoie-le sur WhatsApp et TikTok. Les commandes arrivent dans ton téléphone.' },
];

const OFFRES = [
  {
    id: 'gratuit', nom: 'Gratuit', prix: '0 FCFA', pop: false,
    d: '3 produits · vitrine seulement, sans commandes',
    oui: [
      'Ta boutique en ligne avec ton lien personnel',
      '3 produits avec 1 photo et le prix en FCFA',
      'Le nombre de visites de ta boutique est compté',
      'Tu peux passer à Start quand tu veux',
    ],
    non: [
      'Tes clients ne peuvent pas commander (ni sur WhatsApp, ni par formulaire)',
      'Pas de paiement Mixx by Yas ni Flooz',
      'Pas de guide d’aide',
    ],
  },
  {
    id: 'start', nom: 'Start', prix: '2 500 FCFA/mois', pop: true,
    d: '30 produits · commandes · Mixx / Flooz · Guide d’aide',
    oui: [
      'Tout ce qu’il y a dans Gratuit',
      '30 produits, jusqu’à 3 photos par produit',
      'Tes clients commandent sur WhatsApp ou par formulaire',
      'Paiement à la livraison, Mixx by Yas et Flooz avec tes propres numéros',
      'Zones de livraison avec prix en FCFA',
      'Suivi de chaque commande : nouvelle, confirmée, en livraison, livrée',
      'Guide d’aide dans ton espace vendeur',
    ],
    non: [],
  },
  {
    id: 'pro', nom: 'Pro', prix: '5 000 FCFA/mois', pop: false,
    d: 'Produits illimités · accompagnement personnel · commandes · Mixx / Flooz',
    oui: [
      'Tout ce qu’il y a dans Start',
      'Produits illimités, jusqu’à 5 photos par produit',
      'Accompagnement personnel : on t’aide par WhatsApp à bien lancer et à développer ta boutique',
      'Vidéo publicitaire de 15 secondes pour tes produits, sur demande',
      'Pour les grandes boutiques qui ont beaucoup d’articles',
    ],
    non: [],
  },
];

// Fenêtre qui monte du bas : avantages de l'offre touchée, avec des onglets pour comparer
function FenetreOffre({ id, onChange, onClose }) {
  const o = OFFRES.find((x) => x.id === id);

  useEffect(() => {
    const touche = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', touche);
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', touche); document.body.style.overflow = avant; };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Avantages de l’offre ${o.nom}`}>
      <style>{`@keyframes tbMonte{from{transform:translateY(100%)}to{transform:none}}.tb-fenetre{animation:tbMonte .25s ease-out}@media (prefers-reduced-motion:reduce){.tb-fenetre{animation:none}}`}</style>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        className="tb-fenetre absolute bottom-0 left-0 right-0 mx-auto max-h-[88vh] max-w-xl overflow-y-auto rounded-t-3xl bg-white px-5 pt-3 shadow-2xl"
        style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-gray-300" />
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-2xl font-extrabold">Offre {o.nom}</h3>
            <p className="text-2xl font-extrabold text-promo">{o.prix}</p>
          </div>
          <button onClick={onClose} aria-label="Fermer" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xl font-bold">✕</button>
        </div>

        <div className="mt-4 flex gap-2">
          {OFFRES.map((x) => (
            <button
              key={x.id}
              onClick={() => onChange(x.id)}
              aria-pressed={x.id === id}
              className={`flex-1 rounded-xl py-3 font-bold ${x.id === id ? 'bg-wa text-white' : 'bg-gray-100 text-gray-800'}`}
            >
              {x.nom}
            </button>
          ))}
        </div>

        <ul className="mt-4 space-y-2">
          {o.oui.map((t) => (
            <li key={t} className="flex gap-2 text-lg"><span aria-hidden="true">✅</span><span>{t}</span></li>
          ))}
          {o.non.map((t) => (
            <li key={t} className="flex gap-2 text-lg text-gray-600"><span aria-hidden="true">❌</span><span>{t}</span></li>
          ))}
        </ul>

        <div className="mt-5 space-y-2">
          <Link href="/espace#inscription" className="btn-green">
            {o.id === 'gratuit' ? 'Commencer gratuitement' : 'Créer ma boutique'}
          </Link>
          {o.id !== 'gratuit' && (
            <p className="text-center text-sm text-gray-600">
              Tu crées d’abord ta boutique gratuitement. Ensuite tu passes à {o.nom} dans ⚙️ Réglages, en payant par Mixx by Yas ou Flooz.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Accueil() {
  const [offre, setOffre] = useState(null);
  return (
    <main>
      <header className="flex items-center justify-between px-4 py-4">
        <span className="text-2xl font-extrabold">
          Togo<span className="text-wa">Boutik</span>
        </span>
        <Link href="/espace#connexion" className="rounded-xl border-2 border-gray-300 px-4 py-2 font-bold">
          Connexion
        </Link>
      </header>

      <section className="px-4 pb-8 pt-4">
        <h1 className="text-4xl font-extrabold leading-tight">
          Crée ta boutique en ligne en <span className="text-wa">2 minutes</span>.
        </h1>
        <p className="mt-3 text-xl text-gray-700">Vends au Togo avec WhatsApp et Mobile Money.</p>
        <div className="mt-6 space-y-3">
          <Link href="/espace#inscription" className="btn-green">Créer ma boutique gratuitement</Link>
          <Link href="/espace#boutiques" className="btn-line">Voir les boutiques</Link>
        </div>
        <p className="mt-4 text-center text-base text-gray-600">
          Paiement à la livraison · Mixx by Yas · Flooz · Tout en FCFA
        </p>
      </section>

      <section className="bg-gray-50 px-4 py-8">
        <h2 className="mb-4 text-2xl font-extrabold">Comment ça marche ?</h2>
        <div className="space-y-3">
          {ETAPES.map((e) => (
            <div key={e.n} className="card flex gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-wa text-2xl font-extrabold text-white">
                {e.n}
              </div>
              <div>
                <p className="text-xl font-bold">{e.t}</p>
                <p className="text-gray-700">{e.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 py-8">
        <h2 className="mb-4 text-2xl font-extrabold">Les prix</h2>
        <p className="mb-3 text-gray-600">Touche une offre pour voir ses avantages.</p>
        <div className="space-y-3">
          {OFFRES.map((o) => (
            <button
              key={o.id}
              onClick={() => setOffre(o.id)}
              className={`card block w-full text-left ${o.pop ? 'border-2 border-wa' : ''}`}
            >
              <div className="flex items-center justify-between">
                <p className="text-xl font-extrabold">{o.nom}</p>
                {o.pop && <span className="rounded-full bg-wa px-3 py-1 text-sm font-bold text-white">Populaire</span>}
              </div>
              <p className="mt-1 text-2xl font-extrabold text-promo">{o.prix}</p>
              <p className="text-gray-700">{o.d}</p>
              <p className="mt-2 font-bold text-wa-dark">Voir les avantages ›</p>
            </button>
          ))}
        </div>
        <div className="mt-6">
          <Link href="/espace#inscription" className="btn-green">Commencer gratuitement</Link>
        </div>
      </section>

      {offre && <FenetreOffre id={offre} onChange={setOffre} onClose={() => setOffre(null)} />}

      <footer className="px-4 pb-10 text-center text-sm text-gray-500">
        © TogoBoutik · Fait au Togo 🇹🇬
      </footer>
    </main>
  );
}
