#!/usr/bin/env bash
# Snapshot chiffré de la base liée. La CI ne connaît que la clé publique
# sauvegarde.age.pub : elle chiffre, elle ne déchiffre pas.
set -euo pipefail

: "${SORTIE:?SORTIE manquante}"
: "${TABLE:?TABLE manquante}"

if [[ ! "$TABLE" =~ ^[a-z_][a-z0-9_]*$ ]]; then
	echo "::error::nom de table invalide : $TABLE"
	exit 1
fi

test -f sauvegarde.age.pub || {
	echo "::error::sauvegarde.age.pub introuvable à la racine du dépôt"
	exit 1
}

dossier="$(mktemp -d)"
# Le dump en clair contient les comptes et les données des clients : il ne
# survit pas au script.
trap 'rm -rf "$dossier"' EXIT

supabase db dump --linked -f "$dossier/schema.sql"
supabase db dump --linked -f "$dossier/data.sql" --data-only --use-copy

# Un dump vide s'archive sans erreur et donne une fausse sécurité.
for fichier in schema.sql data.sql; do
	test -s "$dossier/$fichier" || {
		echo "::error::$fichier est vide, snapshot abandonné"
		exit 1
	}
done

# pg_dump écrit le COPY même pour une table vide : ce contrôle vérifie que le
# dump a atteint les tables, pas qu'elles ont des lignes.
metier="\"public\".\"$TABLE\""
tables=("\"auth\".\"users\"" "$metier")
# Avant la première migration, la table métier n'existe pas encore.
if [ "${BASE_VIERGE_ADMISE:-false}" = "true" ] &&
	! grep -qF "$metier" "$dossier/schema.sql"; then
	echo "::notice::base vierge, seul auth.users est vérifié"
	tables=("\"auth\".\"users\"")
fi
for table in "${tables[@]}"; do
	grep -qiF "$table" "$dossier/data.sql" || {
		echo "::error::aucune trace de $table, snapshot abandonné"
		exit 1
	}
done

tar czf - -C "$dossier" schema.sql data.sql | age -R sauvegarde.age.pub >"$SORTIE"

# Un data.sql qui passe de 200 à 12 lignes signale une perte de données en prod.
echo "data.sql : $(wc -l <"$dossier/data.sql") lignes"
echo "chiffré : $(wc -c <"$SORTIE") octets, $SORTIE"
