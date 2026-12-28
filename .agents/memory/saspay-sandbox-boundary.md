---
name: SasPay sandbox boundary
description: Provider-specific safety boundary for testing payment compatibility without real charges.
---

Tester les initiations de paiement uniquement sur l’hôte isolé
`sandbox-api.saspay.me`, avec un accès Sandbox distinct et des données de test
documentées. Ne pas remplacer la clé de production pour une investigation.

**Why:** la [documentation officielle](https://docs.saspay.me/sandbox) précise
que Sandbox possède son propre compte et sa propre base. Elle avertit que le
préfixe d’une clé est une étiquette, pas une protection contre les opérations
réelles : c’est l’URL appelée qui détermine l’environnement.

**How to apply:** contrôler explicitement l’hôte et refuser les redirections
avant tout POST de test. Ne pas utiliser le transport habituel si sa
configuration sélectionne la production. Un refus d’authentification ne dit
rien sur l’acceptation de champs client manquants ; ne pas le présenter comme
un résultat de compatibilité.
