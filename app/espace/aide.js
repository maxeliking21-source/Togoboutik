'use client';
import { useEffect, useState } from 'react';
import { supabase, waLink, siteUrl } from '../lib';

// Contact du support : numéros de la boutique du super admin (aucune variable à configurer)
export function useSupport() {
  const [contact, setContact] = useState(null);
  useEffect(() => {
    supabase.rpc('contact_support').then(({ data }) => setContact((data && data[0]) || null), () => {});
  }, []);
  return contact;
}

function Q({ q, children }) {
  return (
    <details className="rounded-xl border border-gray-200 p-3">
      <summary className="cursor-pointer font-bold">{q}</summary>
      <div className="mt-2 space-y-2 text-gray-800">{children}</div>
    </details>
  );
}

export function Aide({ shop }) {
  const contact = useSupport();
  return (
    <div className="space-y-2">
      <p className="text-gray-700">Touche une question pour voir la réponse.</p>

      <Q q="🚀 Par où commencer ?">
        <p>1. Onglet <b>Boutique</b> : touche <b>➕ Ajouter un produit</b> (photo, nom, prix en FCFA, stock).</p>
        <p>2. Onglet <b>⚙️ Réglages</b> : mets ton numéro Mixx et/ou Flooz si tu veux être payé par Mobile Money, et vérifie tes zones de livraison.</p>
        <p>3. Touche <b>Copier le lien</b> ou <b>Partager WhatsApp</b> et envoie ton lien à tes clients (statut WhatsApp, groupes, Facebook).</p>
        <p>4. Quand un client commande, tu le vois dans l’onglet <b>Commandes</b>.</p>
      </Q>

      <Q q="🛍️ Comment ajouter ou modifier un produit ?">
        <p>Onglet <b>Boutique</b> puis <b>➕ Ajouter un produit</b>. Mets une belle photo (carrée si possible), le nom, le prix et le stock.</p>
        <p><b>Ancien prix</b> : si tu l’écris (plus grand que le prix), il apparaît barré avec un pourcentage de réduction en orange.</p>
        <p><b>Rupture</b> : touche ce bouton quand le produit n’est plus disponible. Le client ne peut plus le commander. Touche <b>Remettre</b> quand il revient.</p>
        <p>Le stock baisse tout seul à chaque commande. Pour changer un prix ou une photo, touche <b>Modifier</b>.</p>
      </Q>

      <Q q="🔗 Comment partager ma boutique ?">
        <p>Ton lien est en haut de l’onglet Boutique : <b>{siteUrl()}/b/{shop.slug}</b></p>
        <p>Touche <b>Copier le lien</b> puis colle-le où tu veux, ou <b>Partager WhatsApp</b> pour l’envoyer directement. Tu peux aussi mettre ce lien dans ta bio Facebook, TikTok ou Instagram.</p>
        <p>Pour changer ton logo, ton nom ou ta description : <b>⚙️ Réglages</b> puis <b>Profil de la boutique</b>.</p>
      </Q>

      <Q q="📦 Comment traiter une commande ?">
        <p>Onglet <b>Commandes</b>. Chaque commande a un statut : <b>Nouvelle</b>, <b>Confirmée</b>, <b>En livraison</b>, <b>Livrée</b> ou <b>Annulée</b>.</p>
        <p>1. Touche <b>💬 Contacter sur WhatsApp</b> pour confirmer avec le client.</p>
        <p>2. Touche le gros bouton orange pour passer au statut suivant : <b>Confirmer</b>, puis <b>Mettre en livraison</b>, puis <b>Marquer livrée</b>.</p>
        <p>3. <b>Annuler</b> remet automatiquement les produits en stock.</p>
        <p>Un point orange sur l’onglet Commandes veut dire qu’il y a des nouvelles commandes à traiter.</p>
      </Q>

      <Q q="💳 Comment marche le paiement Mixx / Flooz ?">
        <p>Dans <b>⚙️ Réglages</b> puis <b>Profil de la boutique</b>, écris ton numéro <b>Mixx by Yas</b> et/ou ton numéro <b>Flooz</b>. Les deux doivent être différents. Un numéro laissé vide n’apparaît pas chez le client. Sans numéro, il n’y a que le paiement à la livraison.</p>
        <p>Le client envoie l’argent à ton numéro, puis il reçoit un SMS de confirmation avec un <b>numéro de transaction</b>. Il le recopie dans le formulaire.</p>
        <p><b>Avant de livrer</b>, regarde ton propre SMS Mixx ou Flooz et compare : le montant et le numéro de transaction doivent être les mêmes. Si tu ne reçois rien, ne livre pas et contacte le client.</p>
      </Q>

      <Q q="🚚 Comment régler la livraison ?">
        <p><b>⚙️ Réglages</b> puis <b>Zones de livraison</b> : ajoute tes quartiers ou villes avec le prix de livraison en FCFA. Le client choisit sa zone dans le formulaire et le total se calcule tout seul. Touche une zone pour changer son prix.</p>
      </Q>

      <Q q="📊 À quoi servent les visites et le Dashboard ?">
        <p>Onglet <b>Commandes</b>, en haut : le tableau <b>Visites de ta boutique</b> montre combien de personnes ont ouvert ta boutique (aujourd’hui, hier, 7 jours, ce mois), combien ont commandé, et le <b>taux</b> (commandes ÷ visites). Une personne compte une fois par jour. Tes propres visites ne comptent pas.</p>
        <p>Onglet <b>Dashboard</b> : tes ventes du jour, du mois, et un graphique des 7 derniers jours. Les commandes annulées ne sont pas comptées.</p>
        <p>Beaucoup de visites mais peu de commandes ? Améliore tes photos, vérifie tes prix et réponds vite sur WhatsApp.</p>
      </Q>

      <Q q="⭐ Quelles sont les offres ?">
        <p><b>Gratuit</b> : 3 produits, vitrine seulement, les clients ne peuvent pas commander. <b>Start</b> : 2 500 FCFA par mois, 30 produits, commandes. <b>Pro</b> : 5 000 FCFA par mois, produits illimités, commandes et un <b>accompagnement personnel</b> : on t’aide par WhatsApp à bien lancer et à développer ta boutique.</p>
        <p>Pour changer d’offre : <b>⚙️ Réglages</b> puis <b>Mon abonnement</b>, touche <b>Passer à…</b>, paie par Mixx ou Flooz, puis envoie la preuve sur WhatsApp. L’offre est activée à la main après vérification du paiement.</p>
      </Q>

      <Q q="🆘 J’ai un problème">
        <p><b>Ma boutique est « en pause » ou « bloquée »</b> : contacte le support, la boutique n’est plus visible des clients tant qu’elle n’est pas réactivée.</p>
        <p><b>J’ai oublié mon mot de passe</b> : il n’y a pas d’email dans TogoBoutik, donc contacte le support avec ton numéro pour qu’on t’aide.</p>
        <p><b>Une photo ne s’envoie pas</b> : réessaie avec une autre photo ou une meilleure connexion.</p>
        <p><b>La page ne se met pas à jour</b> : ferme-la et rouvre-la.</p>
      </Q>

      {contact && contact.whatsapp ? (
        <a
          href={waLink(contact.whatsapp, `Bonjour, j’ai besoin d’aide pour ma boutique "${shop.nom_boutique}" (${shop.slug}).`)}
          target="_blank" rel="noreferrer" className="btn-green mt-2"
        >
          💬 Contacter le support sur WhatsApp
        </a>
      ) : null}
    </div>
  );
}
