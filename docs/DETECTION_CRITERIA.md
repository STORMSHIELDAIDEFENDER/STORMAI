# Critères de détection & méthode d'évaluation — STORMAI

**Lot 9.6** · Responsable : Killian Belet · En lien avec le modèle IA (7.x) et les faux positifs (10.x)

> Ce document définit **comment on juge** qu'une détection est bonne : pour chaque scénario de validation, l'indicateur clé, la logique de détection visée, le résultat attendu, puis les **métriques** et le **modèle de rapport d'audit**.

---

## 1. Du scénario au critère

Chaque scénario de [`SCENARIOS_VALIDATION.md`](SCENARIOS_VALIDATION.md) produit des **indicateurs** dans les événements normalisés. Le module IA transforme ces indicateurs en **features**, puis en **score**. Le critère de détection relie le tout à une **décision attendue**.

| Scénario | Indicateur clé (logs) | Feature(s) | Logique de détection visée | Résultat attendu |
|---|---|---|---|---|
| S1 — Auth répétée | tentatives vers port d'auth depuis 1 IP src | tentatives/min, ratio échecs/succès, cardinalité dst | seuil sur fenêtre glissante + score d'anomalie | `malveillant` · élevé |
| S2 — Pic de charge | events/sec & octets/sec vers 1 dst | débit événements, octets/sec, nb IP src distinctes | écart fort à la **baseline** de charge | `malveillant` · élevé→critique |
| S3 — Exfiltration | ratio octets sortants, fréq./entropie DNS | bytes_sent/bytes_received, fréq. DNS, entropie des labels, réputation dst | anomalie flux sortant + indicateurs DNS | `malveillant` · élevé |
| Réf. légitime | profils normaux (sauvegarde, supervision) | mêmes features, valeurs « normales » | **sous le seuil** | `légitime` · aucune alerte |

## 2. Niveaux d'alerte (proposition)

| Score (0–100) | Niveau | Action analyste |
|---|---|---|
| 0–39 | info | journalisation |
| 40–59 | faible | revue différée |
| 60–79 | moyen | revue |
| 80–89 | élevé | investigation prioritaire |
| 90–100 | critique | investigation immédiate |

> Seuils à calibrer avec l'équipe IA (lot 7.x) sur les jeux de validation.

## 3. Matrice de confusion & métriques

Pour chaque campagne, on classe chaque événement/alerte :

|  | Détecté malveillant | Détecté légitime |
|---|---|---|
| **Réellement malveillant** | Vrai Positif (VP) | Faux Négatif (FN) |
| **Réellement légitime** | Faux Positif (FP) | Vrai Négatif (VN) |

Indicateurs à calculer :

- **Taux de détection (rappel)** = VP / (VP + FN)
- **Précision** = VP / (VP + FP)
- **Taux de faux positifs** = FP / (FP + VN)
- **F1-score** = moyenne harmonique précision/rappel

> Objectif projet : **maximiser le rappel** tout en gardant un **taux de FP maîtrisé** (lien direct avec les lots 10.x de Noah).

## 4. Protocole d'évaluation

1. Rejouer chaque jeu de validation étiqueté dans le pipeline.
2. Comparer les alertes produites aux **étiquettes de référence**.
3. Remplir la matrice de confusion **par scénario**.
4. Calculer les métriques §3.
5. Consigner les écarts (FP/FN) et les causes probables (feature, seuil, règle de filtrage).

## 5. Modèle de rapport d'audit

```markdown
# Rapport d'audit — Campagne <date>

## Périmètre
- Scénarios testés : S1, S2, S3, références légitimes
- Version du modèle : <model_version>
- Jeux de validation : <identifiants>

## Résultats par scénario
| Scénario | VP | FP | VN | FN | Rappel | Précision | Taux FP |
|---|---|---|---|---|---|---|---|
| S1 | | | | | | | |
| S2 | | | | | | | |
| S3 | | | | | | | |

## Faux positifs notables
- …

## Faux négatifs notables
- …

## Recommandations
- Ajustements de seuils / features / règles de filtrage
```

## 6. Statut (lot 9.6)

| Étape | Statut |
|---|:--:|
| Grille scénario → critère | ✅ |
| Niveaux d'alerte proposés | ✅ |
| Métriques & protocole définis | ✅ |
| Modèle de rapport d'audit | ✅ |
| Première campagne mesurée | ⚪ (après génération du trafic) |
