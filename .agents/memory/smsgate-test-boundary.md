---
name: SMSGate financial proof
description: Limits on SMS observations and prerequisites for any Mobile Money reconciliation extension.
---
Le module de réception SMSGate livré sert à observer les SMS Android, notamment
ceux d’opérateurs au Bénin. Un SMS n’autorise jamais à lui seul un crédit.

**Why:** l’utilisateur a initialement demandé « le tester pour les paiement au
benin voir dabord », sans système de paiement. Son cahier des charges ultérieur
envisage un rapprochement multi-pays mais exige une preuve financière fiable,
indépendante du SMS ; sinon le dépôt doit rester à vérifier.

**How to apply:** une extension de rapprochement doit isoler pays, opérateur,
devise et marchand, attribuer le paiement à une demande unique et confirmer
l’encaissement auprès d’une source officielle appropriée avant tout crédit
automatique. Le montant ou le téléphone seuls ne permettent pas l’attribution.
Sans preuve fiable ou en cas d’ambiguïté, conserver une revue manuelle. Protéger
contre le double crédit entre toutes les voies de validation, pas seulement
contre la répétition d’un SMS. Ne pas présenter les jeux de tests ou l’exemple
documentaire comme des messages réellement reçus d’un Android.
