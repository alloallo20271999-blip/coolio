---
name: Python runtime compatibility
description: Imported Replit runtime and uv-managed Python can differ.
---

Conserver un module Python compatible avec la version du projet pour la publication ; un interpréteur disponible uniquement dans l’environnement de développement ne suffit pas.

**Why:** le projet importé configurait Python 3.12 tout en exigeant Python ≥ 3.13. `uv run` fonctionnait dans l’espace de travail grâce à un interpréteur plus récent, mais la publication échouait : aucun interpréteur compatible et téléchargements Python interdits. Le builder de publication a aussi refusé un lockfile uv revision 3, alors que son uv exigeait au moins la revision 5; `uv lock` sans changement de dépendances n’a pas suffi à le réécrire.

**How to apply:** aligner le module Replit et la version sélectionnée par uv. Vérifier `uv sync --frozen --no-python-downloads`; si le lockfile est trop ancien, exécuter `uv lock --upgrade`, puis refaire la synchronisation sans téléchargement Python avant de proposer une nouvelle publication.
