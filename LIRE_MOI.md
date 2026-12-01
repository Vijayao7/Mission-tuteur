# Le tempo d’Adrien — version 21

## Lancer le jeu
Ouvrir Le_tempo_Adrien.html dans un navigateur récent sur ordinateur. Le fichier contient le décor et les 84 MP3 ; aucune connexion n’est nécessaire pendant la partie. Un aperçu de fichier peut ne pas exécuter le jeu : télécharger le HTML et l’ouvrir dans le navigateur. Indiquer son prénom et choisir le personnage tuteur ou tutrice. Le prénom personnalise la présentation et la voix du tuteur correspond au personnage choisi.

## Bilan contextualisé — version 21
Les 132 activités et 24 pièges comportent un récit court pour le bilan : ce qu’Adrien laisse de côté ou décide de faire, puis une conséquence plausible dans son quotidien. Aucun bouton, maintien ou réflexe de joueur n’est invoqué dans ces récits. Aucun résultat scolaire chiffré ni jugement de compétence n’est ajouté. Les conséquences sont des éléments du scénario fictif, pas des observations réelles sur un apprenant.

Les échanges interrompus ont une formulation distincte : Adrien n’a pas recueilli tous les éléments, suivis de la conséquence propre à la situation. Les pièges acceptés décrivent la décision prise et son effet possible pour le client, le groupe ou les collègues.

La rubrique « Tes situations réussies » contient uniquement les activités réussies et les pièges évités. Les erreurs, activités laissées de côté et échanges interrompus restent dans « Les erreurs à reprendre » ; ils ne sont plus dupliqués. Une phrase indique explicitement les cas sans réussite ou sans partie jouée. Le PDF utilise les mêmes récits et le même filtrage des réussites.

Les tests simulés couvrent les trois types d’erreur, les listes sans doublon, les récits du CFA, les données exportées et la création d’un PDF valide. BILAN_CONTEXTUALISE.md recense les textes modifiables ; ils sont stockés dans les champs reportNarrative de content.json.

## Libellés des activités CFA — version 20
Les 48 activités CFA disposent d’un retour court en jeu et d’un libellé précis au bilan : devoir, préparation, coordination du groupe, partage, échéance, créneau ou vérification avant dépôt. Le libellé du bilan et la description de l’action attendue sont repris dans les données exportées en PDF. Une simple vérification avant dépôt n’est pas assimilée à un rendu non déposé.

Les missions d’entreprise conservent leur alternance entre « Mission décalée » et « Mission non traitée ». Le résumé des erreurs distingue les missions d’entreprise et les activités CFA laissées de côté. Le compteur global est renommé « Activités saisies », car il réunit les deux contextes. Les mots des consignes vocales, les délais de maintien, les points et les règles de jeu ne changent pas.

Le tableau CFA_LIBELLES.md et les champs learningFeedback de content.json recensent les formulations. Les tests simulés vérifient les sept catégories dans le message instantané, le résumé des erreurs, les cartes de correction et les données du PDF.

## Partie actuelle et record — version 19
Le point final du titre « À toi de mener le point de suivi » est retiré. Deux lignes distinctes présentent désormais le numéro de la partie consultée et le record personnel, avec le numéro de la partie où ce record a été obtenu.

Exemple : « Partie actuelle : n°2 » puis « Record personnel : 2 635 points — obtenu à la partie n°1 ». Le record n’est pas assimilé au score de la partie actuelle. Les anciens historiques sont conservés : le numéro du record est retrouvé dans les entrées existantes quand il est disponible. S’il n’est plus connu dans un historique ancien tronqué, aucun numéro n’est inventé. Les nouveaux historiques gardent la partie du record même au-delà de cinquante entrées. En cas d’égalité, le premier record connu est conservé.

Les tests couvrent la migration, les records à égalité, les historiques longs, les doubles ouvertures du bilan et les cas où le numéro historique n’est pas connu.

## Badge et messages instantanés — version 18
Le badge du trophée prend la forme d’une pièce en relief : face avec trophée, revers avec étoile et repères de mission, bord biseauté et reflet. À l’ouverture d’un bilan terminé, une rotation de 1,75 seconde montre le revers puis s’arrête sur la face. Les bilans non terminés et les aperçus sans partie ne déclenchent pas cette rotation.

Une flamme SVG anime doucement la série maximale à partir de trois succès consécutifs réellement obtenus. Son intensité dépend des paliers 8 et 12. Elle reste absente sans résultat ou sans série suffisante. Le nombre affiché est le meilleur combo de la partie, pas le combo en cours au moment du bilan.

Les messages du jeu sont ramenés à une courte formule : « Bien joué », « Bien vu », « Bon réflexe », « Dans le tempo », « Belle série », « Bien enchaîné », « Continue ! », « Bonus ×2 », etc. Le nombre de points s’affiche sur une ligne indépendante sous l’encouragement, sans point médian ni phrase chiffrée longue. Les points et les paliers du moteur ne changent pas.

La réduction des animations désactive la rotation, le reflet, les mouvements de flamme et l’apparition animée des messages. Les tests simulés couvrent les valeurs de série, la visibilité de la flamme, les points séparés et le rejeu ; les animations CSS doivent encore être appréciées visuellement dans le navigateur de diffusion.

## Séries et variation des messages — version 17
Les missions laissées passer alternent entre « Mission décalée » et « Mission non traitée », sans répétition consécutive dans cette catégorie. Le libellé choisi est conservé sur la situation pour le bilan et le PDF. Il s’agit d’une formulation de retour de jeu ; la mission n’est pas automatiquement rejouée ni replanifiée par le moteur.

Les succès courts et les maintiens disposent de plusieurs formulations. Des encouragements apparaissent aux séries de 3, 6, 9 et 15 missions. Après 4, 8 et 12 missions réussies consécutives, un message annonce le multiplicateur du prochain gain : ×2, ×3 ou ×4. Les changements de vitesse n’écrasent plus ce message. Les points, seuils de multiplicateur, erreurs et pénalités sont conservés.

Dès quatre missions réussies d’affilée, les centres des cibles et un halo extérieur prennent une teinte bleu cyan. Les bordures et libellés de chaque piste conservent leurs couleurs initiales. La lumière se renforce aux paliers de huit et douze succès. Elle disparaît si la série retombe à zéro ou si la partie se termine ; une nouvelle partie repart sans effet. La légère respiration du halo utilise le temps du jeu et reste immobile en pause. En mode réduction des animations, elle est remplacée par un éclat fixe.

Tests en interface simulée : alternance des messages, encouragements aux paliers, trois intensités visuelles, remise à zéro après une erreur et au rejeu, conservation des pénalités. Le rendu visuel final reste à apprécier dans le navigateur cible.

## Lisibilité, voix et retours de jeu — version 16
- Premier encadré du bilan : textes et comparaisons de scores agrandis, contraste renforcé, bouton « Rejouer une partie » de 56 pixels minimum et texte de 18 pixels.
- Titre « À toi de mener le point de suivi. » sur une ligne sur ordinateur ; retour naturel à la ligne sur petit écran.
- Sept consignes de Léa remplacées par fr-FR-DeniseNeural, débit −2 %, hauteur −4 Hz. C’est une voix de synthèse neuronale, pas une actrice enregistrée. Les fins de silence sont retirées ; durées recalculées et contrôle des sept MP3 effectué. Les autres voix restent identiques.
- Messages de score directement sur la scène, sans fond blanc : « Piège évité », « Maintien réussi », « Erreur », « Consigne à reprendre », « Mission non traitée ». Les points et pénalités restent ceux du moteur.
- Une mission non activée est présentée comme une demande non traitée dans le flux, sans conclure à un retard ni à une incompréhension d’Adrien. Les conseils de reprise restent contextualisés à la mission, aux consignes et aux priorités à examiner lors de l’entretien.
- Secousse de 0,26 seconde et léger éclairage des bords en cas d’erreur ou d’appui hors cible. L’effet ne bloque pas le jeu et se réinitialise entre parties ; désactivé si l’appareil demande une réduction des animations.

Les tests simulés vérifient les retours courts, leur couleur, le déclenchement et la remise à zéro de l’effet d’erreur, le maintien vocal, les jauges, le PDF, le score et les commandes exclusives. Le confort visuel et la perception de la nouvelle voix restent à apprécier dans le navigateur de diffusion.

## Jauges du bilan — version 15
Le trophée et les quatre indicateurs disposent de jauges circulaires SVG. À chaque ouverture d’un bilan joué, elles partent de zéro et atteignent leur valeur en 1,5 seconde, avec un décalage maximal de 0,27 seconde entre les cartes. Les données chiffrées sont affichées immédiatement ; l’animation ne retarde pas l’accès aux résultats.

- Score : le cercle représente le nombre de situations terminées sur le total du parcours, explicitement indiqué sous le score. Il n’existe pas de score maximal inventé.
- Missions : missions réussies / missions proposées.
- Pièges : pièges évités / pièges proposés.
- Erreurs : erreurs / seuil d’arrêt à 5, en couleur chaude ; c’est un avertissement, pas une récompense.

Sans partie jouée, les cercles restent vides et les indicateurs non évalués. La préférence de réduction des animations affiche directement les valeurs finales. Les textes des indicateurs, légendes et détails d’erreurs sont agrandis. Les trois types d’erreurs sont présentés sur trois lignes. Le point décoratif après le nom du jeu est retiré de l’en-tête et du titre d’accueil. Les points, les trophées et l’export PDF conservent leurs règles.

Les valeurs des jauges, le cas sans partie, la structure SVG et la génération du PDF ont été contrôlés en interface simulée. Le rendu de l’animation CSS reste à confirmer dans les navigateurs cibles.

## Lisibilité de la version 14
Les consignes latérales passent à 18–22 pixels sur ordinateur, les noms des interlocuteurs à 17–18 pixels, les matières et aides à 13–14 pixels. Les panneaux sont élargis et plus opaques. Les journées affichent des dates de 15–17 pixels. Les libellés du score atteignent 13 pixels ; les boutons de commande 14 pixels. Ces tailles sont des pixels CSS, indépendamment de l’échelle de l’aperçu de fichier.

Sur petit écran, les tailles sont augmentées en conservant les positions et la géométrie de la piste. La carte de message peut défiler quand le texte dépasse la hauteur disponible. Les espaces entre le bandeau de statistiques et la carte de message sont ajustés. Le moteur, le rythme, les voix, les points et le décor sont conservés.

## Ce qui change dans la version 14
- Une seule scène occupe toute la fenêtre pendant la partie. La piste, la carte de message à gauche, le score à droite, les cinq journées et les commandes flottent au-dessus.
- Le grand open space filmé de la version précédente est retiré : trop de personnes et mouvement trop rapide pour le scénario.
- Nouveau décor photographique reconstitué avec génération d’image, à partir du plan réellement intégré dans Essai_livret_Adrien.html : commercial à gauche, comptabilité/finance à droite, Adrien et Cynthia côte à côte au premier plan. Quatre silhouettes de collègues au maximum. Ce sont des figurants générés, pas des portraits validés des personnages.
- Animation d’ambiance lente : vapeur de tasse et lumière près des fenêtres. Ni vidéo de personnes ni animation 3D des personnages dans cette version. Aucun déplacement de caméra ou effet accéléré.
- Score de rythme, série, multiplicateur du prochain gain, progression des situations et erreurs restent lisibles en surimpression. Une petite jauge montre les réussites restantes avant le prochain multiplicateur.
- Pas de second système de niveaux : les cinq journées, les bonus et les trophées existants portent déjà la progression.
- Le champ de jeu s’ajuste à l’espace disponible. Les cinq boutons ont le même centre horizontal que les cibles de la piste, quel que soit le format.
- Réduction des animations respectée ; pause des effets en dehors du jeu et pendant la pause.

Fonctions conservées : profils tuteur/tutrice, réglages pendant la partie, historique et comparaison des scores, bilan sans partie jouée, export PDF intégré, lien VTS configurable, 132 missions, 24 pièges et 84 MP3.

## Planning et crédibilité
Le parcours reste fixé aux cinq journées en entreprise : 15, 16, 21, 22 et 23 septembre 2026. Les rappels du CFA peuvent arriver n’importe quel jour.

Les situations d’entreprise portent une fenêtre de dates, contrôlée au tirage :
- 15 et 16 : catalogue et premiers repères techniques, découverte ou rappel de l’accueil.
- À partir du 21 : CRM, premières commandes, observation des interfaces avec achats, logistique et comptabilité.
- À partir du 22 : prospection accompagnée, préparation d’un premier appel en autonomie dans un cadre validé.
- 23 : préparation des relances, relais avant le CFA, point de suivi et ressentis.

Les missions de catalogue ne deviennent pas des négociations autonomes. L’autonomie en prospection concerne une préparation ou une recherche délimitée, avec un commercial disponible. Les offres commerciales complètes et contrats en entreprise, prévus les 28–30 septembre, ne sont pas ajoutés au parcours avant le 23. Les projets de contrats ou d’offres au CFA sont des devoirs fictifs distincts.

Thierry évoque une découverte antérieure de l’accueil, sans faire revenir le jeu au 14 septembre. La ligne du planning du 14 peut être élargie en « Poursuite de l’intégration et découverte des services » si cette découverte est prévue ce jour-là.

Suggestions facultatives de libellés larges à intégrer au Gantt :
- 21–23 septembre : « Découvrir le circuit d’une demande client et les services support ».
- 22 septembre : « Réaliser les premières prospections accompagnées » ; responsables : Adrien / Jacques ou Giselle selon la variante retenue.
- 22–23 septembre : « Préparer ses premières actions commerciales en autonomie accompagnée ».
Ces variantes enrichissent le scénario ; le jeu n’a pas modifié le planning fourni.

## Rythme et commandes
Ordinateur : clavier A Z E R T ou souris, selon le mode choisi. Les commandes sont exclusives. Le départ facile conserve le rythme de la version précédente.

Téléphone et tablette : mode tactile imposé après détection de l’appareil ; la largeur seule ne suffit pas à convertir un ordinateur en appareil tactile. Le mode tactile utilise les cinq boutons numérotés 1 à 5. Le clavier et le pointeur souris sont ignorés, le stylet est accepté. Les commandes de jeu ont des cibles d’environ 49 pixels CSS de large au minimum sur le plus petit format simulé (320 pixels) ; leur hauteur varie de 43 pixels en paysage compact à 50 pixels en portrait. Les autres commandes sont regroupées en bas de l’écran et utilisent des libellés courts sur mobile.

Le détail intégral du message est conservé dans la carte d’interlocuteur. Sur petit écran, le titre de la mission et le numéro de piste y sont indiqués ; les initiales de l’interlocuteur identifient la tâche sur le champ de jeu pour éviter du texte minuscule. Les contrôles restent sous la piste. Le démarrage ramène en haut de la scène, avec les statistiques en bandeau flottant compact sur petit écran et le message au-dessus de la piste en portrait. Sur un téléphone très court, la carte du message peut défiler pour conserver le texte intégral.

| Réglage tactile | Facile | Difficile |
| --- | --- | --- |
| Approche au premier jour | 8 s | 6,6 s |
| Approche au dernier jour, avant bonus | 5,4 s | 4,6 s |
| Espacement initial, après la durée d’un maintien | 4,6 s | 3,8 s |
| Espacement final de base | 3 s | 2,6 s |
| Minimum après accélération | 2,6 s | 2,2 s |
| Tolérance autour du passage | 0,85 s | 0,65 s |
| Accélération maximale des séries | 8 % | 12 % |

Une tâche courte demande un appui bref sur la ligne ; une tâche longue demande un maintien jusqu’au signal de fin. Une demande incorrecte doit être laissée passer ou, pour un maintien déjà commencé, refusée en relâchant avant la fin. Pas de maintien simultané obligatoire.

Une tâche visible conserve sa vitesse linéaire. Les bonus ne rapprochent que les tâches qui ne sont pas encore apparues. Les maintiens vocaux se terminent avec le fichier audio. Les interruptions système et changements d’orientation passent par une pause, sans transformer cette interruption technique en erreur.

Quatre situations par jour, vingt au total. Les rappels du CFA restent mêlés aux tâches d’entreprise. Le tirage privilégie les situations non rencontrées récemment, dans les limites de la banque et des fenêtres de dates.

## Voix et synchronisation
84 MP3 neuronaux intégrés, y compris les variantes homme/femme du tuteur. Ce sont des voix de synthèse, pas des acteurs enregistrés. Les silences terminaux ont été retirés, sans supprimer les pauses au milieu des phrases. Les audios ont été décodés ; audio_quality.json contient les mesures de fin de signal.

Le maintien s’arrête sur l’événement ended du fichier audio. Il ne dépend pas d’une durée forfaitaire ajoutée après la voix. Une pause arrête le son et remet la consigne à disposition à la reprise. Une panne de lecture fait basculer sur le maintien visuel sans erreur technique imputée au joueur. Les durées et textes sont dans audio_manifest.json.

Le bouton de test des voix n’est plus proposé à l’accueil. Les audios sont modifiables dans les sources. Pour un remplacement permanent, adapter le fichier audio et sa durée puis reconstruire le HTML.

## Décor et mouvement
Le décor unique est open_space_equipe.webp, une image reconstituée par génération à partir du plan du livret. Le plan utilisé est celui intégré à la page 3 d’Essai_livret_Adrien.html (version 122), pas l’ancien plan séparé Plan_Volneria.png. Le bureau d’Adrien se situe à gauche de celui de Cynthia, le commercial est à gauche et comptabilité/finance à droite. Il s’agit d’une interprétation en perspective des repères du plan, pas d’un relevé architectural ou d’une photographie des locaux réels.

La scène est fixe ; deux effets SVG/CSS animent très doucement la vapeur du café et la lumière des fenêtres. Les personnes restent fixes. La préférence de réduction des animations désactive ces effets. L’image ne zoome pas et la caméra ne bouge pas. Le changement de sexe du profil agit sur la voix et les libellés du tuteur, sans prétendre représenter un personnage photographié dans le décor.

Le décor, les voix et le moteur restent intégrés au HTML autonome. Le jeu ne télécharge ni vidéo ni modèle externe. VISUEL.md et media_provenance.json documentent la création et la référence. La vidéo Mixkit de la version 12 n’est plus fournie ni affichée.

## Fin de partie, score et rejeu
Le score reste celui du moteur : une tâche courte validée rapporte 100 points avant multiplicateur ; un maintien ajoute jusqu’à 160 points selon sa durée de référence. Le multiplicateur va de ×1 à ×4 et augmente après chaque groupe de quatre missions réussies consécutives. Le HUD annonce le multiplicateur du prochain gain, accompagné du nombre de réussites restantes avant son évolution. Une tâche manquée, un maintien interrompu, un piège activé ou un appui hors cible remet la série à zéro. Éviter un piège ne compte pas comme une mission réussie pour ce bonus. Les pénalités existantes sont conservées : piège −100, maintien interrompu −30, appui sans cible −10, avec plancher à zéro. Les situations terminées incluent les erreurs : la jauge « Parcours » est une progression de partie, pas une note de maîtrise.

Arrêt à la cinquième erreur ou à la fin des cinq journées. Une tâche manquée, un maintien interrompu et un piège accepté comptent comme une erreur. Entraînement sans limite.

Le score et le trophée apparaissent en haut du bilan. Or à partir de 95 % de situations réussies ou pièges évités, Argent à partir de 85 %, Bronze sinon pour un parcours complet. En cas d’arrêt anticipé, le bilan reprend les erreurs rencontrées et invite à écouter Adrien et à adapter son rythme. Les situations non rencontrées ne sont pas comptées comme erreurs.

Le résultat est comparé à la partie précédente du même prénom sur l’appareil : écart, réussite, erreurs et record. Un changement de niveau ou de commandes entre deux parties est signalé. Si les réglages sont modifiés pendant une partie, son résultat est affiché mais reste hors comparaison pour ne pas comparer un essai à paramètres variables aux autres parties. Les scores bruts dépendent aussi du tirage des situations. Le score de jeu ne mesure ni la compétence professionnelle ni la confiance réelle d’Adrien.

« Rejouer » ouvre les cartes de difficulté et de commandes. Annuler revient au bilan sans nouveau score. Le profil et l’historique sont conservés. Un abandon manuel n’ajoute pas de score ; une partie arrêtée à cinq erreurs est enregistrée. Le stockage est local lorsque le navigateur le permet, sinon limité à la session. Le bouton de téléchargement génère un PDF avec les scores, le message de bilan, les erreurs et les situations rencontrées. Les accents français et la pagination sont conservés. Un bilan sans partie jouée indique explicitement que les scores ne sont pas établis. La suite pédagogique se déroule dans le dialogue VTS du module.

## Relier le dialogue VTS
Dans integration.json, renseigner vtsUrl avec le lien réel du dialogue, puis exécuter python3 construire.py depuis le dossier des sources. Le bouton ouvrira alors directement ce lien dans le même onglet. Une URL HTTP ou HTTPS est nécessaire. Tant que le champ reste vide, le bouton affiche un message indiquant que la suite se déroule dans le module ; aucun lien fictif n’est utilisé. Le passage au questionnaire interne des anciennes versions n’est plus proposé.

## Sources modifiables
construire.py reconstruit le HTML autonome avec Python 3 sans dépendance supplémentaire. open_space_equipe.webp est le décor plein écran ; sa provenance et son prompt sont documentés dans VISUEL.md. content.json : textes et fenêtres de dates ; engine.js : tirage et règles ; app.js : interface et audio ; score_history.js : historique ; export_pdf.js : export ; integration.json : lien VTS ; style.css et index.template.html : présentation ; bureau.webp, tasse.webp, pot.webp et desk_original.js : bureau du livret ; audio/ : 84 MP3.

vendor/pdf-lib.min.js est la distribution intégrée de pdf-lib, avec sa licence MIT dans vendor/PDF-LIB-LICENSE.md. Aucune connexion n’est nécessaire pour exporter un bilan.

## Vérifications
- Tests du moteur, des commandes exclusives, du maintien terminé avec l’audio, des réglages pendant la partie et du rejeu conservés et exécutés.
- Bilan partiel ou sans partie, erreurs, historique et génération réelle du PDF vérifiés en environnement simulé.
- Six formats tactiles simulés : 320×568, 390×844, 844×390, 768×1024, 1024×768 et 1180×820. Détection des appareils, blocage clavier/souris, voix, réglages et pause à la rotation.
- Structure DOM et identifiants uniques, image intégrée, absence de vidéo et d’emplacement non remplacé.
- Dimensions calculées sur huit formats, dont 1440×900 et 1920×1080 ; taille et alignement des boutons avec les cibles.
- Alignement mathématique des quatre pastilles de l’accueil conservé.
- Nouvelle scène générée inspectée visuellement, puis intégrée comme média de fond indépendant du canevas de jeu.

Ces vérifications utilisent des interfaces et dimensions simulées. Elles ne remplacent pas une vérification visuelle de toutes les pages dans les navigateurs et sur des appareils physiques. Le lien VTS reste vide, conformément au choix du commanditaire.

## Référence pédagogique
Les situations et devoirs sont fictifs, inspirés des blocs et matières du BTS Conseil et commercialisation de solutions techniques, RNCP41757 : https://www.francecompetences.fr/recherche/rncp/41757/
Les missions de distribution de pièces couvrent le conseil technique, le suivi commercial, la relation client et les interfaces internes, adaptées à une première phase d’intégration.
