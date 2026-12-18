# Plan du laboratoire de test isolé — STORMAI

**Lot 9.1** · Responsable : Killian Belet · Démarche **défensive (blue team)**

> Objectif : disposer d'un environnement **isolé** et **reproductible** pour générer du **trafic étiqueté de validation** et mesurer la détection du module IA, sans aucun risque pour la production. Ce document décrit l'**architecture et les règles d'isolation**, pas d'outillage offensif.

---

## 1. Principes d'isolation

- **Aucune connectivité** vers la production ni vers Internet (réseau fermé).
- **Segmentation** : VLAN / sous-réseau dédié derrière le pare-feu Stormshield.
- **Données synthétiques uniquement** : pas de données réelles ni sensibles.
- **Réversibilité** : machines virtuelles à base de **snapshots** (remise à l'état initial après chaque campagne).
- **Traçabilité** : chaque campagne est horodatée et étiquetée (scénario, début/fin, opérateur).

## 2. Architecture

```mermaid
flowchart LR
    GEN[Hôte « générateur »<br/>trafic de validation] --> SNS[Pare-feu Stormshield<br/>SNS]
    SNS --> TGT[Hôte « cible »<br/>services de test]
    SNS -->|Syslog| COL[Collecteur Syslog]
    COL --> PIPE[Pipeline STORMAI<br/>collecte → normalisation → …]
```

| Composant | Rôle | Remarques |
|---|---|---|
| **Pare-feu Stormshield (SNS)** | Filtrage + émission des logs Syslog | Cœur de la collecte |
| **Hôte générateur** | Produit le trafic de validation (légitime et de test) | Dans le VLAN isolé |
| **Hôte cible** | Expose des services de test (ex. SSH, HTTP) | Sans données réelles |
| **Collecteur Syslog** | Reçoit et horodate les logs du SNS | Entrée du pipeline |
| **Pipeline STORMAI** | Normalisation → features → inférence | Voir `ARCHITECTURE.md` |

## 3. Plan d'adressage (exemple)

| Élément | Sous-réseau / hôte | Interface SNS |
|---|---|---|
| VLAN lab | `10.99.0.0/24` | zone dédiée, non routée vers prod |
| Générateur | `10.99.0.10` | — |
| Cible | `10.99.0.20` | — |
| Collecteur Syslog | `10.99.0.30` | reçoit le flux Syslog du SNS |

> À adapter à l'infra réelle. Vérifier qu'aucune règle ne route le VLAN lab vers d'autres zones.

## 4. Export des logs Stormshield (conceptuel)

- Activer l'émission **Syslog** du SNS vers le collecteur (`10.99.0.30`).
- Sélectionner les catégories utiles (filtrage/connexions) alignées sur le [schéma d'événement](EVENT_SCHEMA.md).
- Vérifier l'**horloge** (NTP) de tous les hôtes pour des horodatages cohérents.

## 5. Procédure de campagne de validation

1. Restaurer les snapshots (état initial).
2. Démarrer la collecte Syslog.
3. Générer une fenêtre de **trafic légitime de référence** (baseline).
4. Générer le **scénario** ciblé (voir [`SCENARIOS_VALIDATION.md`](SCENARIOS_VALIDATION.md)), en notant début/fin.
5. Arrêter la collecte, **étiqueter** le jeu (scénario + période).
6. Archiver le jeu étiqueté pour l'évaluation (voir [`DETECTION_CRITERIA.md`](DETECTION_CRITERIA.md)).

## 6. Règles de sécurité du lab

- Lab **débranché** de tout réseau tiers pendant les campagnes.
- Accès restreint aux membres du projet.
- Aucune exportation de trafic hors du lab ; seuls les **jeux étiquetés anonymisés** quittent l'environnement.
- Nettoyage (snapshots) après chaque campagne.

## 7. Statut (lot 9.1)

| Étape | Statut |
|---|:--:|
| Plan du lab défini | ✅ |
| Montage réseau / VLAN | ⚪ |
| Hôtes (générateur, cible, collecteur) provisionnés | ⚪ |
| Export Syslog validé jusqu'au pipeline | ⚪ |
