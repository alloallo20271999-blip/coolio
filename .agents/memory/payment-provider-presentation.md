---
name: Payment provider presentation
description: Customer-facing automatic payment branding without changing financial provenance.
---
Ne pas afficher le nom SasPay ni le nom Paynora dans les textes, messages
d’erreur, instructions de paiement automatique ou adresses de suivi/checkout
présentées aux clients sur le site (utiliser /paiement-auto côté client).

**Why:** l’utilisateur a demandé « ASSURE TOI QUE AUCUN MENTION DE SAASAPY NE
SAFFICHE LORS DES PAIEMENT AUTO » puis « Ne mentionne jamais saspay ni paynora
d'or notre plateforme lors des paiements ».

**How to apply:** employer des libellés neutres en français et en anglais, y
compris pour les messages fournis par un service externe. Préserver les
identifiants du prestataire, les références financières, la vérification
serveur et la compatibilité des anciens liens. Ce masquage de présentation
ne doit jamais faire disparaître la provenance vérifiable dans l’administration.
Ne pas promettre de modifier l’identité affichée sur des pages externes qui ne
sont pas contrôlées par le site.

Ne jamais envoyer le nom de domaine du site (ex. scooter.hair, ebike.hair,
REPLIT_DOMAINS, Origin, Referer, return_url, email ou User-Agent lié au domaine)
aux agrégateurs de paiement (Paynora, SasPay). Utiliser des alias techniques
neutres et rel="noopener noreferrer" + referrerPolicy="no-referrer" sur les
liens de checkout externes.

**Why:** l’utilisateur a demandé « Assure toi de ne jamais envoyer les informations
du nom du domaine de notre site au aggregateur ».
