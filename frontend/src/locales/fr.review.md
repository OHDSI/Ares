# French translation: terms to review

`fr.json` was translated from `en.json`, reusing the French of OHDSI Atlas
(Atlas3 `src/locales/fr.json`) wherever the same English exists. The lines
below are the choices made without an Atlas equivalent, or where Atlas had
several. Change a term in `fr.json`; `node scripts/i18n-check.mjs` checks keys
and placeholders. A key removed from `fr.json` simply shows in English.

## Conventions used everywhere
Decided by the user (2026-12-21):
- Condition → "condition", as Atlas: Occurrence de condition, Type de condition, Conditions. Eras as Atlas too: Période de condition, Période d'exposition médicamenteuse, Durée de la période.
- Release (a snapshot of a data source) → "Instantané": Dernier instantané, Date de l'instantané, Instantanés des sources de données. Real versions keep "Version" (vocabulary, CDM, DQD, WebAPI, release notes).
- "#" in headers stays "#": "# de personnes", "# d'enregistrements", "# réussies".
- Dechallenge / rechallenge → "arrêt" / "réintroduction" (Health Canada pharmacovigilance terms), with no English loanwords.
- Days abbreviation → "j" ("{days} j").
- Canadian official terms (user, 2026-12-21): Device → "instrument médical" (Health Canada, Règlement sur les instruments médicaux); Procedure → "intervention" (CIHI, Classification canadienne des interventions en santé); Ethnicity → "origine ethnique" and Male/Female → "masculin/féminin" (Statistics Canada). "Mappé" kept (OQLF accepts "mappage" and "mise en correspondance"). Outcome → "résultat": term standardized (normalisé) by INESSS and the federal Translation Bureau in TERMIUM Plus ("composante mesurable observée à la suite d’une intervention"; "issue" only for a disease or a pregnancy). Race stays "Race": no Canadian official equivalent for the OMOP notion.

Other conventions:
- Outcome → Résultat; Target → Cible.
- Domains: Occurrence de condition, Exposition médicamenteuse, Occurrence d'intervention, Occurrence de visite, Exposition à un instrument médical.
- On-screen tables → "Tableau"; database (CDM) tables → "Table" ("Table du CDM").
- N/A → "S. O."; "< MT" (minimum threshold) → "< SM" (seuil minimal).
- Typography: "…", a space before ":", "%", "?" and "!"; "{value} $" for amounts.
- Numbers and dates use the `fr-CA` format (`_language.formatLocale`).
- Raw OMOP column names (MIN_VALUE, CONCEPT_NAME, …) are kept as they are.

## Shell

- Drug Eras → Ères médicamenteuses (explorer.reports.drugEras, comparison.drugEras) — parallel to "Exposition médicamenteuse"; alt. "Ères de médicament"
- Visit Occurrence → Visite (explorer.reports.visitOccurrence, comparison.visitOccurrence) — taken from Atlas; loses the "Occurrence" nuance, alt. "Occurrence de visite"
- Domain Table / Cohort Table / Cost Table → Table de domaine / Table de cohortes / Table des coûts (explorer.reports.*, comparison.*) — "Table" (database table) kept distinct from core "Tableau" (UI table)
- Search (icon label) → Recherche (shared.toggleIcon.search) — Atlas variants: "Recherche" (2) vs "Rechercher" (1); picked most frequent, though "Rechercher" fits a button
- Cohorts → Cohortes (explorer.reports.cohorts) — Atlas variant is lowercase "cohortes"; capitalized for a menu label
- Characterization → Caractérisation (home.characterization) — Atlas variant lowercase; capitalized
- Zero baseline / Non-zero baseline → Axe à partir de zéro / Axe à partir de la valeur minimale (settings.baseline) — rephrased for clarity; alt. "Base zéro" / "Base non nulle"
- Sticky navigation bar → Barre de navigation fixe (settings.stickyNavBar.title)
- Striped rows → Lignes alternées (settings.stripedRows.title)
- Dev tools / Developer → Outils de développement / Développeur (settings.devWidget.title, sections.developer)
- Chart color scheme → Palette de couleurs des graphiques (settings.colorScheme.title)
- Tableau Classic / Soft Earth / High Contrast → Tableau classique / Tons de terre doux / Contraste élevé (settings.colorScheme.schemes) — "Tableau" here is the vendor palette name, not the UI noun; Okabe-Ito unchanged
- Range (Min/Max or P10/P90) → étendue (settings.minMax.description)
- Network Comparison Tool → Outil de comparaison du réseau (explorer.reports.networkComparisonTool)
- Quality Assessment → Évaluation de la qualité (explorer.reports.qualityAssessment)
- Domain Continuity → Continuité des domaines (explorer.reports.domainContinuity)
- Network Diversity Report → Rapport de diversité du réseau (explorer.reports.networkDiversityReport)
- Network Cost Index → Index des coûts du réseau (explorer.errors.networkCostIndexNotAvailable)
- Is Stationary → Stationnaire (explorer.comparison.isStationary) — column header; alt. "Est stationnaire"
- Seasonality Score → Score de saisonnalité (explorer.comparison.seasonalityScore, seasonalityComment)
- Observed by Month → Observation par mois (explorer.comparison.observedByMonth) — alt. "Personnes observées par mois"
- "by" in chart titles → "selon" (Population selon la race, Années d'observation selon l'âge…), but "par" for time/type (par mois, par type, par personne)
- Source Dialect → Dialecte de la source (info.webApi.sourceDialect)
- Source ID → ID source (info.webApi.sourceId) — Atlas wording; inconsistent with common.conceptId "ID du concept"
- Commit ID / Branch / Timestamp → ID du commit / Branche / Horodatage (info.webApi.*) — git jargon kept ("commit")
- Submit an issue on GitHub → Signaler le problème sur GitHub (errors.technicalError.codeError, errors.submitIssueOn) — also fixed "Github" → "GitHub"
- Expires: {date} → Expire le : {date} (settings.account.expires)
- Selected: {count}/{max} → Sélectionnées : {count}/{max} (settings.defaultSources.selected) — feminine plural agrees with "sources"
- You have been logged out → Vous avez été déconnecté (errors.auth.loggedOut) — masculine generic; alt. "Vous êtes maintenant déconnecté(e)"
- Loader joke captions → allez… / fais quelque chose ! / TRAVAILLE !! / …quelque chose ? / HA ! / oh oh. (shared.loader.captions) — informal tutoiement on purpose; reviewer may prefer other jokes
- records-by-domain.csv → lowercase filename (explorer.errors.recordsByDomainNotFound) — English had a capitalized "Records-by-domain.csv"; actual file name is lowercase

## Widgets

- Search → Rechercher (widgets.conceptSearch.search) — Atlas has "Recherche" (2) vs "Rechercher" (1); used the verb because it is a button.
- Completed → Terminé (primevue.completed) — Atlas has "TERMINÉE" (caps, feminine); sentence case, masculine (refers to an upload).
- Search... or : col op value → Rechercher… ou : col op valeur (widgets.tableToolbar.searchPlaceholder) — "col op" kept as syntax hint; check that "valeur" is fine and that the space before ":" does not mislead about the query syntax (query starts with ":").
- Scope → Portée (widgets.selectionEdit.scope) — alternative: "Étendue".
- Concept-wide → Tout le concept (widgets.selectionEdit.scopes.conceptWide) — alternative: "Ensemble du concept".
- Toggle … → Afficher ou masquer … (widgets.chartHeader.*) — tooltips for toggle buttons.
- Fullscreen / Exit fullscreen (Esc) → Plein écran / Quitter le plein écran (Échap) (widgets.tableToolbar.*) — French keyboard name for Esc.
- Aggregate function / Aggregate value → Fonction d'agrégation / Valeur agrégée (widgets.pivot.*).
- Row/Column attributes → Attributs de ligne / de colonne (widgets.pivot.*).
- RC / DRC / PC / DPC → kept as-is (widgets.conceptSearch.rc…dpc) — column codes (record count, descendant record count, person count, descendant person count); French initials would be NE/NED/NP/NPD if wanted.
- CLOSE / CANCEL / LOAD → FERMER / ANNULER / CHARGER (widgets.conceptSearch.*) — kept upper case like the English.
- Concept N/A → Concept S. O. (widgets.conceptSearch.statusHelp.notAvailable) — literal; alternative "Concept non disponible".
- Dev Tools → Outils de développement (widgets.devTools.title).
- Logs → Journaux (widgets.devTools.logs.name); Backend output → Sortie du serveur (…description); log buffer → tampon des journaux.
- Polling → Interrogation (widgets.devTools.pausePolling, pollingEvery) — alternative: "actualisation automatique".
- Live → En direct (widgets.devTools.live).
- Vacant spot / tbd → Emplacement libre / à définir (widgets.devTools.vacant.*).
- updated {time} → mis à jour à {time} (widgets.devTools.updatedAt) — assumes {time} is a clock time; use "mis à jour {time}" if it is relative ("il y a 5 s").
- Records Per Person → Enregistrements par personne (widgets.infoPanel.recordsPerPersonFailed) — same text as recordsPerPerson, as in English.
- Non-Stationary Time Series → Série chronologique non stationnaire (widgets.infoPanel.nonStationary).
- {count} M / {count} F → {count} H / {count} F (widgets.infoPanel.maleCount/femaleCount) — H for Homme.
- Concept Identifier → Identifiant du concept (widgets.infoPanel.conceptIdentifier).
- Match All / Match Any → Toutes les règles / Au moins une règle (primevue.matchAll/matchAny) — PrimeVue's own fr locale uses "Correspond à tous/à au moins un".
- Upload → Téléverser (primevue.upload) — Québec usage.
- File sizes → o, Ko, Mo, Go… (primevue.fileSizeTypes) — French octet units.
- am/pm → a.m./p.m. (primevue.am/pm) — Canadian French; calendar likely shows 24 h anyway.
- Wk → Sem. (primevue.weekHeader).
- dayNamesMin → D, L, Ma, Me, J, V, S (primevue.dayNamesMin) — Ma/Me to tell Tuesday and Wednesday apart.
- Weak/Medium/Strong → Faible/Moyen/Fort (primevue.weak…) — password strength (masculine for "mot de passe").
- Scroll Top → Revenir en haut (primevue.aria.scrollTop).
- Jump to Page Dropdown/Input → Liste déroulante / Champ d'accès à une page (primevue.aria.jumpToPage*).
- Zoom In/Out → Zoom avant/arrière (primevue.aria.zoomIn/zoomOut).

## Network

- Days Supply → Nombre de jours d'approvisionnement (drilldown.daysSupply) — Atlas glossary has "Jours d'approvisionnement"; core term used.
- Length of Era → Durée de l'ère (drilldown.lengthOfEra) — Atlas glossary has "Durée de la période"; core term used.
- Metric → Indicateur (comparison.metric) — Atlas glossary gives "Mesure", which would clash with Measurement → Mesure.
- Issues → Problèmes (dataQuality.*, overview.dataQualityIssues, requiredConcepts.issues) — "Anomalies" is an alternative.
- pp (percentage points) → pp (comparison.deltaPointsHeader, deltaPointsValue) — French "points de pourcentage" also abbreviates as "pp"; a space now goes before it ("{value} pp").
- Network Cost Index → Indice des coûts du réseau (cost.title) — "Index" could also mean a list or table of contents ("Répertoire des coûts").
- Total Charge → Montant facturé total (cost.totalCharge) — based on core Charge → Montant facturé.
- Diversity Report → Rapport sur la diversité (diversity.title).
- Scope → Portée (annotations.scope) — "Étendue" is an alternative.
- Created At / Updated At → Créée le / Mise à jour le (annotations.*) — feminine, agreeing with "annotation".
- Count Value → Valeur du nombre (drilldown.countValue) — this is COUNT_VALUE (a record count); "Valeur de dénombrement" is an alternative.
- Start/End Observed → Début/Fin de l'observation (overview.startObserved/endObserved).
- Average Update Frequency (days) → Fréquence moyenne de mise à jour (jours) (overview.averageUpdateFrequency).
- Age range → Tranche d'âge; range (years, requirements) → Intervalle (feasibility.range.*) — "Plage" is an alternative for "Intervalle".
- Stationary / Non-stationary → Stationnaire / Non stationnaire (requiredConcepts.*) — statistical sense (time series).
- Time series → Série chronologique (requiredConcepts.timeSeries) — "Série temporelle" is an alternative.
- Desired Domains / Requirements → Domaines souhaités / Exigences relatives aux … (feasibility.*.title) — "Critères" is an alternative for "Exigences".
- Present → Présent (finalEstimation.present).
- Source Value → Valeur source (unmapped.sourceValue).
- CDM Table / Field → Table CDM / Champ CDM (unmapped.*, dataQuality.issuesByCdmTable, tooltip.tableValue) — "table" kept for database tables, unlike common.table → Tableau (UI tables). The tooltip "Table : {value}" shows a CDM table name, so it uses "Table".
- Learn about … / Learn how to interpret … → En savoir plus sur … / Apprendre à interpréter … (drilldown.learn*).
- Measurement Value Distributions by Database and Unit → Distribution des valeurs de mesure par base de données et par unité (drilldown.measurementValueDistributions).

## Release

- Length of Era → Durée de l'ère (domainTable.lengthOfEra) — Atlas has "Durée de la période"; core list imposes "ère".
- Days Supply → Nombre de jours d'approvisionnement (domainTable.daysSupply) — Atlas has "Jours d'approvisionnement"; core list used.
- Persons → Personnes (cohorts.indexEvent.persons) — Atlas lowercase "personnes"; capitalized as a header.
- New / Existing / Resolved / Stable (DQ delta) → Nouvelles / Existantes / Résolues / Stables (source.dataQualityDelta.*) — feminine plural agreeing with "vérifications"; Atlas has "NOUVELLE"/"Résolus" in other contexts. Series labels kept in capitals.
- Issues → Problèmes (source.dataQualityIssues.*) — alternative: "Anomalies".
- Pass / Fail → Réussies / Échouées (dataQuality.overview.pass/fail) — plural, follows core "Passed/Failed".
- % Records Failed → % d'enregistrements en échec (results.percentRecordsFailed) — alternative: "% d'enregistrements non conformes".
- Rows Violated → lignes en violation (results.rowsViolated, percentRowsViolated) — alternative: "lignes non conformes".
- Verification / Validation → Vérification / Validation (dataQuality.overview) — Kahn framework context.
- Licensee → Titulaire de licence (dataQuality.metadata.licensee).
- DQ Execution Date → Date d'exécution de la QD (historicalDataQuality.dqExecutionDate) — "QD" abbreviation of qualité des données; could spell it out.
- Sd → É.-T. (cohorts.sd) — abbreviation of écart-type.
- Index Event Breakdown → Répartition des événements index (cohorts.indexEvent.title) — "événement index" is OHDSI usage; alternative "événement de référence".
- Time Distribution → Distribution temporelle (cohorts.timeDistribution.title).
- Temporal Choices → Choix temporels (cohorts.characterization.temporalChoices).
- Cost Time series → Série chronologique des coûts (cost.timeSeriesTitle).
- Total Charge → Montant facturé total (cost.totalCharge) — from core "Charge".
- $ {value} → {value} $ (cost.amount) — Canadian French currency order.
- Is Stationary → Stationnaire (temporal.isStationary) — boolean column header.
- Domain Table → Table du domaine (domainTable.title) — "table" here is a CDM database table, not the UI "Tableau"; same for "CDM Table" → "Table du CDM".
- Domain Density → Densité des domaines (domainDensity.title).
- Data Strands → Volets de données (source.dataStrands.title) — from core "Data strand".
- Domain Continuity → Continuité des domaines (source.domainContinuity.title).
- Count person → Nombre de personnes (releaseListing.countPerson).
- Count value → Nombre (domainTable.countValue) — alternative "Valeur du nombre".
- Age Decile → Décile d'âge (ageDecile).
- Record Count Proportion → Proportion d'enregistrements (recordCountProportion*) — "count" dropped, same meaning as RPP.
- "No matching concept" kept in English inside « » (domainTable.stratificationByVisitHelp) — it is the literal OMOP concept name shown in data.
- fontWeightHelp: "preattentive processing" → traitement préattentif; "font weight" → graisse de police.
- Cohort Diagnostics kept as product name (performance.cohortDiagnosticsTitle).

## Strategus

- positive dechallenge / rechallenge → arrêt positif / réintroduction positive (analyses.dechallengeRechallenge.description)
- Dechal (column) → Arrêt (targetTable.dechal) — short header; reviewer may prefer "Arrêt/réint."
- D./R. prefixes → A./R. (dechal.numDAttempt etc.: "# A.Tentatives", "# R.Échecs") — A = arrêt, R = réintroduction; Attempt/Fail/Success → Tentatives/Échecs/Succès
- Failed Dechallenge Cases → Cas d'arrêt en échec (dechal.failedCasesTitle)
- Dechallenge/Rechallenge Exposure/Outcome → Exposition (arrêt) / Résultat (réintroduction) (dechal.chart.*)
- # Exp Eras → # Ères d'exp. (dechal.numExpEras) — "ère" follows core "Length of era → Durée de l'ère"
- Eval Window → Fenêtre d'éval. (dechal.evalWindow)
- Time-to-event → Délai jusqu'à l'événement (analyses.timeToEvent.label, titles.timeToEvent); TTE column → Délai (targetTable.tte)
- Risk Factors → Facteurs de risque (analyses.riskFactors.label)
- Case Series → Série de cas (analyses.caseSeries.label)
- Case / Non-case → Cas / Non-cas (riskFactors.*)
- Washout → Période de sevrage (washout) (columns.outcomeWashout); plain "période de sevrage" elsewhere (prompts, context.washout) — reviewer may prefer "période de blanchiment" or keeping "washout"
- Clean window → Fenêtre sans résultat, abbreviated "Fen. sans résultat" (incidence.cleanWin, incidence.facetLabel) — no Atlas equivalent
- Person Days → Personnes-jours (incidence.personDays)
- /100py → /100 p.-a. (personnes-années) (incidence.rateP100py, ratePer100py) — Atlas writes "personnes-années" in full; abbreviation chosen for short headers
- Prop. /100p → Prop. /100 pers. (incidence.propP100p)
- Cohort Incidence → Incidence dans la cohorte (analyses.cohortIncidence.label)
- Sex stratify / Sex stratified → Stratifier par sexe / Stratifié par sexe (incidence.*)
- at index → à la date index (analyses.*.description)
- Subset (cohort) → Sous-ensemble; subset cohort → cohorte sous-ensemble; parent cohort → cohorte parente (columns.subset, cohortGenerator.cohortDefinition.*)
- Comparator → Comparateur (Atlas glossary)
- Features (binary/continuous) → Caractéristiques binaires/continues (views.*, notes.*)
- Timing → Moment (columns.timing)
- Timespan → Intervalle de temps (tte.timespan)
- Attrition → Attrition; Dropped → Exclus; Retained → Retenus (Atlas glossary "retenus"); Number Lost → Nombre perdu (cohortGenerator.*)
- Cohort Counts → Effectifs des cohortes (cohortGenerator.tabs.counts)
- Subjects → Sujets (shared.subjects)
- Patient(-level) Prediction → Prédiction au niveau du patient (about.patientPrediction, about.studyDescriptionText)
- Cohort Diagnostics → Diagnostics de cohortes (about.cohortDiagnostics)
- Backend → serveur (backendUnreachable)
- DB → BD (dataSources.*, targetTable.dbComp)
- DB Holder → Détenteur de la BD (dataSources.dbHolder)
- Docs → Documentation (dataSources.docs)
- vs {name} → c. {name} (cohortComparison.versus) — Canadian legal/academic usage; reviewer may prefer "vs {name}"
- No. → N° (caseSeries.no)
- Match mode → Mode de correspondance (filterInput.matchMode)
- Exit fullscreen (Esc) → Quitter le plein écran (Échap) (exitFullscreen) — Échap is the Canadian-French key label
- Contents → Table des matières (protocol.contents)
- Atlas glossary conflict: "SMD" → Atlas has "DMS"; kept SMD per brief
- Atlas glossary: "Generate" → Générer; "Persons at Risk" → Personnes à risque; "Cohort Definition" → Définition de cohorte (single variants)
