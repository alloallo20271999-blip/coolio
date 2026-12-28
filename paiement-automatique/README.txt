CODE SOURCE — PAIEMENT AUTOMATIQUE

Cette archive regroupe le code source du frontend et du backend de l'application
HONOR, les contrats API/types générés, les migrations et la documentation des
intégrations SasPay et Paynora.

CONTENU
- artifacts/openi-auth-preview/src/ : interface React complète. Le parcours
  commence dans src/pages/Pay.tsx et l'écran de paiement est DirectPay.tsx.
- artifacts/api-server/backend/ : API Flask complète, intégrations,
  vérifications serveur, réconciliation, webhook SasPay et migrations SQL.
- lib/api-spec/openapi.yaml : contrat API source.
- lib/api-client-react/src/generated/ : hooks/types frontend générés.
- lib/api-zod/src/generated/ : validations/types backend générés.
- docs de paiement : backend/PAYNORA.md et backend/SASPAY.md.

CONFIGURATION DES SECRETS
Définir côté serveur uniquement, via le gestionnaire de secrets de l'hébergeur :
- PAYNORA_SECRET_KEY
- SASPAY_API_KEY
- SASPAY_WEBHOOK_SECRET (pour le webhook SasPay)

Aucune valeur de secret n'est incluse dans cette archive. Ne jamais placer ces
clés dans le frontend, dans un fichier commité, ou dans un message.

POLITIQUE ACTUELLE
- Bénin, Togo, Burkina Faso, Cameroun et Côte d'Ivoire : choix Paynora/SasPay
  dans l'administration pour les nouvelles demandes automatiques.
- Niger et Wave Côte d'Ivoire restent manuels.
- Le serveur confirme le paiement auprès du prestataire avant de créditer le
  compte. Les réponses de création/redirection ne suffisent pas.
- Les nouvelles fiches client utilisent des alias techniques neutres. Les
  paiements existants gardent leur corps/idempotence ; le code ne peut pas
  renommer les anciennes fiches déjà stockées par le prestataire.

Les migrations SQL sont versionnées dans backend/migrations. Vérifier la
documentation du projet et appliquer le processus de migration de l'hébergeur
avant d'utiliser ces fichiers dans un autre environnement.
