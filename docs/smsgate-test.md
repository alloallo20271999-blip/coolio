# SMSGate — test de réception Android au Bénin

## Périmètre

Ce module observe les SMS. Il ne valide aucun paiement, ne rapproche aucun dépôt,
ne recherche aucun client à partir du SMS et ne crédite aucun solde.

- URL publique prévue après publication : **https://ebike.hair/api/webhooks/smsgate**
- Méthode : **POST**
- Type : **application/json**
- Événement à enregistrer : **sms:received**
- Administration habituelle, après connexion : onglet **Test SMSGate**

Le site doit être republié avec la nouvelle table avant le test externe.
Ne pas utiliser une adresse de prévisualisation privée pour l’Android.

## Configuration de la sécurité

1. Dans SMSGate Android, ouvrir **Settings → Webhooks → Signing Key**.
2. Copier exactement la clé dans le secret serveur **SMSGATE_WEBHOOK_SECRET**
   via le champ sécurisé Replit. Ne pas l’envoyer dans le chat ou dans une URL.
3. Conserver la même clé sur l’Android et sur le serveur.
4. Vérifier que la date et l’heure automatiques de l’Android sont activées.

SMSGate signe les requêtes avec :

- `X-Timestamp` : horodatage Unix en secondes ;
- `X-Signature` : signature hexadécimale HMAC-SHA256.

La signature porte sur **les octets originaux du corps, suivis de X-Timestamp,
sans séparateur**. Le serveur exige une signature valide et un horodatage à
moins de cinq minutes. Il refuse les notifications si la clé n’est pas configurée.
Aucune clé n’est envoyée au navigateur.

## Enregistrer le webhook sans communiquer ses identifiants au site

Pour le mode Cloud SMSGate :

1. Connecter l’Android à SMSGate Cloud et autoriser la réception des SMS.
2. Ouvrir **https://dashboard.sms-gate.app**.
3. Se connecter avec les identifiants affichés par l’application Android.
   Ces identifiants ne sont pas nécessaires dans ce projet.
4. Dans **Webhooks**, créer une entrée avec l’URL HTTPS ci-dessus et
   l’événement **sms:received**. Limiter l’entrée à l’Android utilisé pour le test.
5. Attendre la synchronisation puis vérifier l’entrée dans
   **Settings → Webhooks → Registered webhooks** sur l’Android.

Les modes Local et Cloud ont des listes différentes. En mode Local/Private,
enregistrer le même événement auprès de l’API correspondante, selon la
documentation officielle. Ne pas enregistrer la même entrée plusieurs fois.

## Effectuer un vrai test

1. Publier la version avec la base de données et le secret.
2. Ouvrir l’administration du site et sélectionner **Test SMSGate**.
3. Depuis un autre téléphone, envoyer un SMS **non sensible** à la SIM Android :
   `Test reception SMSGate Benin`.
4. Garder l’Android connecté à Internet. Si le constructeur limite les tâches
   de fond, autoriser SMSGate à fonctionner en arrière-plan.
5. Vérifier que le compteur augmente et que l’expéditeur, le contenu, les dates,
   le statut et les identifiants apparaissent.
6. Ouvrir **Voir le payload JSON original** pour consulter le véritable message
   reçu par le serveur. Ce JSON n’est pas accessible publiquement.

Le tableau s’actualise toutes les dix secondes lorsqu’il est ouvert ; il ne
rafraîchit pas automatiquement pendant la lecture d’un payload ou d’anciennes
pages. Le bouton **Actualiser** permet de revenir aux messages les plus récents.
Les dates affichées utilisent le fuseau du Bénin. La date déclarée par l’Android
et la réception par le serveur sont affichées séparément.

Ne pas envoyer de codes OTP ou de messages personnels pour ce test. Employer
de préférence une SIM dédiée. Un SMS opérateur de paiement reste une observation :
sa réception **ne prouve pas un encaissement** et n’entraîne aucune validation.

## Exemple officiel du format, pas un SMS réellement reçu sur ce site

```json
{
  "deviceId": "ffffffffceb0b1db0000018e937c815b",
  "event": "sms:received",
  "id": "Ey6ECgOkVVFjz3CL48B8C",
  "payload": {
    "messageId": "abc123",
    "message": "Android is always a sweet treat!",
    "sender": "6505551212",
    "recipient": "+1234567890",
    "simNumber": 1,
    "receivedAt": "2024-06-22T15:46:11.000+07:00"
  },
  "webhookId": "LreFUt-Z3sSq0JufY9uWB"
}
```

Les champs supplémentaires sont conservés. Le serveur ne devine pas des champs
`from`, `text` ou `phone` à la place du format documenté.

## Réponses et débogage

- **200** : notification enregistrée durablement, ou doublon déjà enregistré.
- **401** : signature absente/invalide, ou horodatage trop ancien/futur.
- **400 / 413 / 415** : format invalide, corps trop volumineux ou type incorrect.
- **503** : configuration de sécurité absente ou stockage indisponible.

Les doublons sont identifiés par appareil et identifiant de notification, ainsi
que par appareil et identifiant de SMS pour `sms:received`. Ils augmentent le
nombre de livraisons, pas le nombre de SMS.

Les autres événements authentifiés sont conservés comme **non traités**, sans
augmenter le compteur de SMS. Ils sont visibles dans **Tous les événements**.
Les journaux HTTP ne contiennent ni corps de SMS ni clé de signature.
Le corps original et le JSON sont conservés en base ; seules les sessions de
l’administration peuvent les consulter. Le module ne les transmet à aucun autre service.

En cas de notification absente, ouvrir sur l’Android
**Settings → Webhooks → Webhook Queue**, puis consulter l’URL, l’état et l’erreur.
SMSGate réessaie automatiquement les livraisons qui échouent.
Les tests automatisés utilisent exclusivement des données synthétiques et des
clés de test isolées : ils ne constituent pas une réception réelle depuis un téléphone.

## Documentation officielle consultée

- https://docs.sms-gate.app/features/webhooks/
- https://docs.sms-gate.app/services/web-dashboard/
