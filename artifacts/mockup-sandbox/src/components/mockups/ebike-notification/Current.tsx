import { useState } from "react";
import "./_group.css";

const links = [
  ["Groupe WhatsApp", "https://chat.whatsapp.com/FsLLzRGELbHDBefDY3JLQp?s=cl&p=i&mlu=4&ilr=4&iam=2"],
  ["Groupe Telegram", "https://t.me/+uZ-9XZeYk35lOWU0"],
  ["Chaîne WhatsApp", "https://whatsapp.com/channel/0029VbEIGFwCXC3P9ltlHF02"],
];

export function Current() {
  const [closed, setClosed] = useState(false);
  return <div className="ebn-current">
    {closed ? <p className="ebn-closed">Notification fermée pour cette visite.</p> : <section className="ebn-current-card" aria-labelledby="ebn-current-title">
      <h1 id="ebn-current-title">Notification de la plateforme</h1>
      <div className="ebn-current-copy">
        <p className="ebn-current-disclaimer">Bonus de bienvenue : 1 500 FCFA. Dépôt minimum : 2 500 FCFA.</p>
        <p>Bienvenue sur votre espace E-BIKE Pro.</p>
        <ol>
          <li>Le dépôt minimum est de 2 500 FCFA. Le crédit intervient après vérification et approbation du paiement.</li>
          <li>Bonus d'inscription : 1 500 FCFA pour les nouveaux comptes.</li>
          <li>Les revenus quotidiens, la durée et le montant total sont indiqués sur chaque offre VIP avant l’achat.</li>
          <li>Parrainage : 40 % au niveau 1, 2 % au niveau 2 et 1 % au niveau 3, uniquement sur le premier dépôt approuvé de chaque filleul. Aucune commission sur les dépôts suivants.</li>
          <li>Chaque achat VIP conserve les conditions enregistrées lors de sa confirmation.</li>
          <li>Les revenus des produits achetés sont automatiquement crédités sur votre solde toutes les 24 heures après l’achat.</li>
          <li>Retrait minimum : 1 500 FCFA. Frais : 20 %. Nombre de demandes illimité, sous réserve du solde disponible. Un VIP actif est requis. Ouverture de 09 h à 18 h, heure du Maroc ; fermeture automatique à 18 h.</li>
          <li>Rejoignez nos groupes WhatsApp et Telegram pour suivre les offres de la plateforme. Retrouvez également notre service client sur notre chaîne WhatsApp.</li>
        </ol>
      </div>
      <footer className="ebn-current-actions"><div>{links.map(([label, href]) => <a key={href} href={href}>{label}</a>)}</div><button type="button" onClick={() => setClosed(true)}>Désactiver les rappels</button></footer>
    </section>}
  </div>;
}

export default Current;
