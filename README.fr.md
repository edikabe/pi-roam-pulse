# Pulse

[English](README.md) · [Historique](CHANGELOG.md) · [Feuille de route](https://github.com/edikabe/pi-roam-pulse/blob/main/ROADMAP.md)

**Repère les sessions encore en cours et les réponses qui t’attendent.** Pulse affiche des raccourcis dynamiques en haut de la barre latérale de Coding dans Pi Roam. Tes sessions restent dans leurs dossiers d’origine.

![Barre latérale de Coding : Design system a une réponse à lire, API v2 est en réflexion et aucune session n’est en erreur. Les deux sessions restent dans l’arborescence.](docs/screenshots/rail-fr.png)

## Installation

Dans Pi Roam **1.12 ou version ultérieure de la branche 1.x**, ouvre **Plugins → Ajouter un plugin** et colle cette source :

```text
git:github.com/edikabe/pi-roam-pulse
```

Ouvre Coding. Pulse apparaît au-dessus des sessions épinglées, sous le Dock si tu utilises [Tuning](https://github.com/edikabe/pi-roam-tuning). Tuning est facultatif.

## Suivre une session

| Rubrique | Quand la session apparaît | Quand elle disparaît |
| --- | --- | --- |
| **Réponses à lire** | Pi signale une nouvelle réponse non lue pour toi. | Après le délai de lecture depuis Pulse ou l’arborescence dans le même onglet, dès l’affichage sinon. |
| **En réflexion** | Un agent commence à travailler. | L’agent termine. Ouvrir la session ne l’interrompt pas et ne masque pas le raccourci. |
| **En erreur** | Pi signale un échec. | Pi cesse de signaler l’erreur, par exemple lors d’une nouvelle tentative. Consulter l’erreur ne suffit pas. |

**Repères manuels de Tuning.** Si le marquage manuel est activé dans Tuning, « Marquer comme non lue » ajoute aussi la discussion à « Réponses à lire » dans ce navigateur. Les discussions en cours ou en erreur gardent leur rubrique. Rouvrir la discussion ou retirer le repère supprime ce rappel manuel, sans modifier le délai des réponses non lues de Pi.

**Délai de lecture.** Dans les préférences de Pulse, choisis Immédiat ou de 1 à 30 secondes (3 par défaut). Ouvre une session de « Réponses à lire » depuis Pulse ou l’arborescence dans cet onglet. La dernière réponse terminée doit rester visible sans interruption. Changer de session, faire défiler la réponse hors de l’écran ou masquer l’onglet remet le compteur à zéro. Pi marque toujours la réponse comme lue immédiatement. Seul le réglage est synchronisé : les rappels sont temporaires et disparaissent si le panneau est démonté ou la page rechargée. Choisis Immédiat pour effacer les rappels si un horodatage manque.

Clique sur un raccourci pour ouvrir la session d’origine. Pulse utilise les permissions et les marques de lecture de Pi, sans créer de boîte de réception séparée. Il liste uniquement les sessions auxquelles tu as accès sous la racine de la barre latérale, par activité décroissante. Une session n’apparaît que dans une rubrique à la fois.

Clique sur un titre pour replier ou déplier la rubrique. Une rubrique vide se replie automatiquement et se rouvre dès qu’une session y apparaît. Un **+** après le compteur indique que tu peux charger la suite avec **Afficher plus**.

## Personnaliser Pulse

Ouvre **ton nom → Vos préférences → Pulse**. Les modifications s’appliquent immédiatement et suivent ton compte sur les appareils connectés au même serveur Pi.

![Réglages de Pulse : affichage des sections vides, interrupteurs de visibilité et flèches pour réordonner les trois rubriques.](docs/screenshots/settings-fr.png)

- **Afficher les sections vides** laisse les titres visibles avec un compteur à zéro par défaut. Désactive cette option pour masquer Pulse lorsqu’il n’y a rien à signaler.
- **Rubriques** permet de masquer chaque groupe et de le déplacer avec les flèches. Une rubrique masquée garde sa position. Par exemple, remonte **En réflexion** d’un cran pour voir les agents actifs en premier.

## Développement

Exécute `npm ci`, `npm test`, `npm run check` et `npm run test:page` (Chrome). Pour vérifier la position du Dock avec une copie locale de Tuning, lance `PULSE_TUNING=/chemin/absolu/vers/tuning npm run test:page`.

[MIT](LICENSE) · Edikabe
