# Scénarios de validation du module de détection — STORMAI

**Lot 9.2** (Définition & documentation des scénarios) · amorces pour **9.1** (lab isolé) et **9.6** (critères de détection)
Responsable : Killian Belet · Démarche **défensive (blue team / detection engineering)**

> Ce document décrit **quoi détecter** et **comment**, pas comment mener une attaque. Chaque scénario est caractérisé par les **traces observables dans les logs normalisés** et les **critères de détection** attendus du module IA. Toute génération de trafic est confinée à un **laboratoire isolé** et produit des **jeux de données étiquetés** de validation.

---

## 1. Objectif et méthode

Le module IA doit distinguer un comportement **légitime** d'un comportement **malveillant** à partir des logs Stormshield. Pour le mesurer, on définit un **catalogue de scénarios** : chacun décrit un comportement de référence, les **indicateurs attendus** dans les événements normalisés (voir [`EVENT_SCHEMA.md`](EVENT_SCHEMA.md)) et les **critères de détection** correspondants.

Structure d'un scénario :

| Rubrique | Contenu |
|---|---|
| Objectif | Quelle capacité de détection le scénario éprouve |
| Comportement observé | Description **conceptuelle** du phénomène (niveau log, pas opérationnel) |
| Indicateurs attendus | Ce que l'on doit voir dans les logs / features |
| Critères de détection | Règle/seuil et logique d'alerte visés |
| Résultat attendu | Étiquette (`légitime`/`malveillant`) et niveau d'alerte |

## 2. Plan du laboratoire isolé (amorce 9.1)

- **Réseau segmenté** dédié (VLAN isolé), **sans route vers la production ni Internet**.
- **Composants minimaux** : pare-feu Stormshield (SNS), un hôte « cible », un hôte « générateur de trafic de validation », un collecteur **Syslog**.
- **Sortie** : les logs Syslog du SNS alimentent le pipeline STORMAI (collecte → normalisation → …).
- **Données** : uniquement synthétiques / de test, aucune donnée réelle sensible.
- **Traçabilité** : chaque session de génération est **horodatée et étiquetée** (scénario, début/fin) pour construire un jeu de validation propre.

## 3. Catalogue de scénarios

### S1 — Tentatives d'authentification répétées (bruteforce SSH/HTTP)
- **Objectif** : détecter une multiplication anormale de tentatives d'authentification depuis une source.
- **Comportement observé** : forte répétition de tentatives de connexion vers un service d'authentification, sur une courte fenêtre de temps.
- **Indicateurs attendus** (logs/features) :
  - taux élevé de connexions vers les ports d'auth (22, 80/443) depuis **une même IP source** ;
  - nombreux événements `action = block` / échecs ;
  - **faible diversité** de destinations, régularité temporelle (cadence quasi constante).
- **Critères de détection** : dépassement d'un **seuil de tentatives sur fenêtre glissante** par IP source + score d'anomalie élevé.
- **Résultat attendu** : `malveillant` · niveau **élevé**.

### S2 — Pic de charge anormal (saturation volumétrique & applicative)
- **Objectif** : détecter un afflux anormal de trafic vers une cible.
- **Comportement observé** : volume de requêtes/paquets très supérieur au profil habituel vers une destination, éventuellement depuis plusieurs sources.
- **Indicateurs attendus** :
  - explosion du **nombre d'événements/seconde** vers une destination ;
  - **volumétrie** (paquets/octets) anormale ;
  - nombreuses connexions très courtes ; possible **multiplicité d'IP sources**.
- **Critères de détection** : **écart fort au profil de charge** de référence (baseline) de la destination.
- **Résultat attendu** : `malveillant` · niveau **élevé → critique**.

### S3 — Sortie de données inhabituelle (exfiltration DNS/HTTP)
- **Objectif** : détecter un transfert sortant anormal.
- **Comportement observé** : flux sortant atypique — volume/fréquence de requêtes DNS inhabituels, ou flux HTTP sortant disproportionné.
- **Indicateurs attendus** :
  - **ratio `bytes_sent` / `bytes_received`** élevé en direction sortante ;
  - **fréquence/volume de requêtes DNS** anormal pour un hôte ; **entropie** élevée des noms demandés ;
  - destinations à **faible réputation** (champ d'enrichissement).
- **Critères de détection** : anomalie sur le **flux sortant** combinée aux indicateurs DNS.
- **Résultat attendu** : `malveillant` · niveau **élevé**.

## 4. Trafic légitime de référence (indispensable pour les faux positifs)

Pour éviter que le module ne sur-alerte, le lab doit aussi produire du **trafic normal étiqueté** (références « négatives »), à cadrer avec Noah (lots 10.x — FP) :

- sauvegardes planifiées, mises à jour, supervision/health-checks ;
- scans **internes autorisés** (outils d'inventaire) ;
- pics d'usage **légitimes** (heures de pointe).

Ces références servent de **baseline** et de cas de contrôle des faux positifs.

## 5. Grille des critères de détection (amorce 9.6)

| Scénario | Indicateur clé | Critère de détection visé | Étiquette |
|---|---|---|---|
| S1 Auth répétée | tentatives/min par IP src, ratio échecs | seuil sur fenêtre glissante + anomalie | malveillant |
| S2 Pic de charge | events/sec & octets/sec par dst | écart à la baseline de charge | malveillant |
| S3 Exfiltration | ratio octets sortants, fréq./entropie DNS | anomalie flux sortant + DNS | malveillant |
| Réf. légitime | profils normaux | **aucune alerte** (contrôle FP) | légitime |

**Métriques d'évaluation** à relever lors des campagnes : vrais/faux positifs, vrais/faux négatifs, **taux de détection** et **taux de faux positifs** par scénario.

## 6. Matrice de couverture (suivi)

| Scénario | Défini | Trafic de validation généré | Validé vs module IA |
|---|:--:|:--:|:--:|
| S1 Auth répétée | ✅ | ⚪ | ⚪ |
| S2 Pic de charge | ✅ | ⚪ | ⚪ |
| S3 Exfiltration | ✅ | ⚪ | ⚪ |
| Réf. légitime | ✅ | ⚪ | ⚪ |

> Prochaines étapes : monter le lab (9.1), générer les jeux étiquetés dans l'environnement isolé (9.3–9.5), puis confronter au module IA et consigner les métriques (9.6).
