---
name: Authentication panel styling
description: Preserve the supplied illustrations and isolate overrides from the shared financial form reset.
---

Corriger les particularités de ces panneaux localement, sans affaiblir la remise
en forme partagée des champs financiers. Le sélecteur général des champs accumule
une forte spécificité avec ses nombreuses exclusions `:not()` : placer un override
dans une couche CSS ne suffit pas toujours. Les exceptions BTL doivent cibler les
identifiants précis des champs, dans la même couche que le reset, avec `!important`.

**Why:** le reset partagé cumule une couche CSS prioritaire et une forte spécificité
dans `:is()`/`:not()`. Des overrides apparemment plus précis ont laissé un second
rectangle dans la recherche malgré `border: 0 !important`.

**How to apply:** vérifier les styles calculés et les états ouverts. Pour les règles
importantes, utiliser le même niveau de couche que le reset, puis une cible
d’identifiant locale. Limiter l’exception aux champs concernés, sans modifier les
champs financiers ou administrateur.
