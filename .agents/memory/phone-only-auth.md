---
name: Phone-only authentication scope
description: Durable authentication and recovery requirements for this app.
---

Use a phone number and password for registration and sign-in. Do not require an email address or SMS code.

**Why:** the user explicitly requested a simple phone-and-password flow without email or SMS. Without a second channel, the app cannot verify phone ownership or offer verified self-service password recovery.

**How to apply:** keep the phone-only flow unless the user changes scope; continue to explain the verification and recovery limits.

Administrative recovery is allowed, but it must not become a public reset based only on knowing a phone number. Require the independent administrator session, fresh administrator authentication and explicit confirmation; preserve the account's financial data.

**Why:** the user approved individual administrator-assisted password recovery after a real account could not be reset. That approval does not establish phone ownership or authorize an unauthenticated recovery flow.

**How to apply:** distinguish administrator-assisted recovery from self-service recovery. Never put an actual customer's temporary password in code, configuration, logs or memory.

Pour les paiements automatiques, générer le nom, le prénom et l’e-mail
automatiquement côté serveur, sans demander ces champs au client.

**Why:** l’utilisateur a remplacé la saisie manuelle par cette instruction
explicite : « générer automatiquement un seul nom d'utilisateur prénom et émail
automatiquement en arrière plan si l'utilisateur veut payer ».
L’utilisateur a ensuite confirmé que ce remplissage fonctionne : « Ça a marché
bien bravo ». Conserver ce parcours sans saisie manuelle des trois champs.

**How to apply:** utiliser des identifiants techniques stables, pas une identité
personnelle présentée comme vérifiée. Générer une adresse ne crée pas de boîte
mail et ne garantit pas la livraison de reçus. Ne pas changer Wave manuel ni
réécrire les coordonnées des demandes historiques. Ne pas annoncer une
acceptation par le prestataire sans l’avoir vérifiée.

Un champ requis dans la requête documentée du prestataire n’implique pas que le
client doive le saisir manuellement à chaque paiement.

**Why:** l’utilisateur a montré un parcours tiers avec confirmation du téléphone,
du montant et de l’opérateur, puis demande envoyée, sans saisie visible du nom,
du prénom ou de l’e-mail. Ces captures ne révèlent pas les données envoyées par
le serveur tiers et ne prouvent pas que l’API accepte leur omission.

**How to apply:** distinguer les exigences du payload et les choix d’interface.
Ne pas présenter la saisie manuelle comme une obligation universelle de SasPay ;
vérifier une alternative documentée ou testée avant de retirer les validations.

Les blocages de connexion doivent être vérifiés avant de calculer ou comparer
le mot de passe, avec des compteurs persistants partagés entre les serveurs.
Un refus doit conserver son compteur malgré le retour d’une erreur.

**Why:** la protection précédente renvoyait une erreur après plusieurs échecs
mais continuait à vérifier chaque nouveau mot de passe ; les compteurs en mémoire
étaient aussi perdus au redémarrage et non partagés entre répliques.

**How to apply:** tester que même un mot de passe correct n’est pas évalué
pendant le blocage, préserver l’expiration du blocage et séparer les espaces
de limitation des clients et de l’administration.

Hide Niger from the customer-facing country selectors on registration and sign-in only; keep the backend country list and payment handling unchanged.

**Why:** the user explicitly limited the change to the frontend.

**How to apply:** filter +227 in the two authentication pickers. Do not remove Niger from the country API, deposit flows, or historical records.

Use real account data, not simulations. Until an actual payment provider is connected, financial actions must be unavailable rather than creating simulated transactions or implying funds moved.

**Why:** the user asked to remove demonstration text and use real data. Removing labels alone would misrepresent simulated activity as real payments.

**How to apply:** never mix old simulation records into financial histories or balances. Keep user-supplied reference rates distinct from activated financial terms.

Show the notification on every navigation to the home page, even if the visitor previously dismissed it; keep the separate notification page.

**Why:** the user explicitly described this recurring home-page behavior.

**How to apply:** do not persist dismissal across visits or browser-history navigation.
