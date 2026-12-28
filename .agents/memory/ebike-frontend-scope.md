---
name: BTL frontend reference scope
description: Exact-reference redesign boundary and earlier user corrections about geometry, administration and real financial terms.
---

Conserver uniquement le menu de navigation du bas actuel ; ne pas réintroduire
l’icône de menu en haut des pages utilisateur.

**Why:** l’utilisateur a demandé de supprimer le menu supérieur et de conserver celui du bas.

**How to apply:** garder le logo et les notifications dans l’en-tête, sans menu déroulant supplémentaire.

Le 4 décembre 2026, l’utilisateur a remplacé la direction E-BIKE Pro rouge et bleu
par les quinze captures BTL fournies : « On change le front-end complètement avec
la copie complète et exacte des captures d’écran. On garde uniquement le backend ».

**Why:** la nouvelle demande remplace l’ancienne direction visuelle, pas les
règles financières, pays éligibles ou données réelles du backend.

**How to apply:** copier les écrans et leurs états, sans déduire les offres
commerciales ou limites de paiement des chiffres de démonstration des captures.

Il refuse une simple recoloration, même avec de nouvelles images : il demande de
changer complètement la géométrie, le positionnement et le regroupement des cartes,
sur chaque page et chaque état du paiement. « Un ancien utilisateur ne doit plus
reconnaître le site. » Cette correction sur la géométrie reste applicable au
nouveau modèle BTL.

L’utilisateur exige « image conforme, géométrie conforme, couleurs conformes,
section exacte, images nettes » et des arrière-plans bleus à 100 % d’opacité.
Une approximation générale ou des parcours fonctionnels réussis ne suffisent pas.

**Why:** après la première livraison BTL, il a répété : « Je veux de la précision
et de l’exactitude dans ton travail ».

**How to apply:** comparer les rendus connectés aux fichiers de référence réels,
en normalisant leur résolution, le viewport et les barres natives du téléphone.
Ne pas mesurer à partir de l’aperçu redimensionné du chat. Reprendre les sections,
leurs positions et les ressources sources ; contrôler les couleurs et opacités
calculées, pas seulement la présence de cartes ou de textes.

La marque publique actuelle doit aussi figurer dans le HTML envoyé par le serveur,
les métadonnées de partage et le nom de l’application installable, sans mention de
NARKE Industrie(s). Une correction uniquement JavaScript n’est pas suffisante.

**Why:** l’utilisateur a montré un aperçu publicitaire qui gardait l’ancienne marque
alors que l’interface du navigateur avait déjà été renommée ; les robots de partage
peuvent lire le HTML sans exécuter le remplacement JavaScript.

**How to apply:** vérifier titres et descriptions dans la réponse HTML brute et
dans le navigateur. Ne pas renommer les identifiants techniques ou les données
financières pour corriger une marque de présentation. Un ancien aperçu déjà
enregistré par un service externe peut rester en cache après la correction.

**Why:** l’utilisateur a explicitement demandé cette limite lors de la fourniture
du modèle d’accueil, puis a demandé explicitement la refonte complète des autres pages.
Il a signalé à nouveau que les cartes du compte et de l’équipe restaient reconnaissables.

**How to apply:** travailler sur la présentation et les interactions frontend ;
préserver les comptes, API, codes produits, montants réels et règles financières.
L’administration est explicitement exclue : « ne touche pas le rendu de
l’administration, travaille juste sur le site seul ». Conserver son rendu existant,
y compris ses feuilles de style, ses formulaires et sa géométrie.
**Why:** l’utilisateur a corrigé explicitement le périmètre : la refonte concerne
uniquement le site utilisateur, pas l’administration.
Ne pas déduire des tarifs, stocks, livraisons ou nouvelles offres à partir des
images de référence. Ne pas reproduire de fausse barre d’état de téléphone.
Recomposer réellement les structures et l’ordre des contenus ; ne pas valider la
refonte à partir des couleurs et des textes seuls. Comparer les vues connectées et
les états ouverts, y compris le paiement, avant d’annoncer une correction complète.

L’utilisateur rejette aussi les pages « débordées, trop grandes et non stylées » :
sur mobile, garder des titres et bandeaux proportionnés, des actions équilibrées,
des en-têtes bornés et des états vides proches de leur contenu.

**Why:** après la refonte, ses captures ont encore montré des titres géants,
un logo et une cloche démesurés sur Retrait, des décorations coupées et de grands
espaces vides. La réussite des parcours fonctionnels ne prouvait pas la qualité visuelle.

**How to apply:** examiner les pages utilisateur connectées en entier sur téléphone,
pas seulement le premier écran ou l’absence de défilement horizontal global.
Contrôler les dimensions réelles des en-têtes, icônes et contrôles, ainsi que les
états vides et les sections situées sous la ligne de flottaison.

Le catalogue doit afficher « les informations des produits configurés depuis
l’admin », sans inventer des offres. Les intitulés génériques VIP peuvent adopter
la présentation du modèle de référence côté site utilisateur, sans modifier les
noms personnalisés des produits.

**Why:** l’utilisateur a signalé que les produits affichés ne venaient pas de
l’administration, puis a précisé cette demande après l’explication d’une correction
ciblée de la lecture du catalogue côté serveur.

**How to apply:** préserver les noms enregistrés et les codes en données ; ne
renommer que leur présentation générique VIP sur le site. Garder les noms
personnalisés configurés par l’administrateur, les prix, revenus et durées enregistrés ;
laisser le catalogue vide si aucun produit n’est configuré. Cette correction
n’autorise pas à étendre les règles d’achat ni à modifier le rendu de l’administration.

Ne pas afficher de section catalogue ou de cartes de produits sur l’accueil ; les
produits restent disponibles depuis la page dédiée et sa navigation.

**Why:** le 4 décembre 2026, l’utilisateur a demandé de supprimer la section des
produits de la page d’accueil.

**How to apply:** garder l’accueil centré sur ses éléments de référence et conserver
le catalogue, les achats et les favoris sur leur page produit.
