#!/usr/bin/env bash
# Archive chiffrée d'un bucket du projet lié. La CI ne connaît que la clé
# publique sauvegarde.age.pub : elle chiffre, elle ne déchiffre pas.
set -euo pipefail

: "${BUCKET:?BUCKET manquant}"
: "${GARDER:?GARDER manquant}"

if [[ ! "$BUCKET" =~ ^[a-z0-9][a-z0-9_-]*$ ]]; then
	echo "::error::nom de bucket invalide : $BUCKET"
	exit 1
fi

if [[ ! "$GARDER" =~ ^[1-9][0-9]*$ ]]; then
	echo "::error::garder doit être un entier positif : $GARDER"
	exit 1
fi

test -f sauvegarde.age.pub || {
	echo "::error::sauvegarde.age.pub introuvable à la racine du dépôt"
	exit 1
}

dossier="$(mktemp -d)"
trap 'rm -rf "$dossier"' EXIT

attendus="$(
	supabase db query --linked -o csv \
		"select count(*) from storage.objects where bucket_id = '$BUCKET'" |
		tail -n 1 | tr -d '[:space:]"'
)"

[[ "$attendus" =~ ^[0-9]+$ ]] || {
	echo "::error::nombre de fichiers illisible : « $attendus », archive abandonnée"
	exit 1
}

if [ "$attendus" -eq 0 ]; then
	if [ "${BUCKET_VIDE_ADMIS:-false}" != "true" ]; then
		echo "::error::bucket $BUCKET vide, archive abandonnée"
		exit 1
	fi
	echo "::notice::bucket $BUCKET vide, rien à archiver"
	echo "fichiers=0" >>"$GITHUB_OUTPUT"
	exit 0
fi

supabase storage cp -r "ss:///$BUCKET" "$dossier" --linked --experimental --jobs 8

fichiers="$(find "$dossier" -type f | wc -l | tr -d ' ')"

# Une archive partielle se publierait sans erreur et remplacerait les bonnes.
# `-ge` : un fichier peut arriver pendant le téléchargement.
test "$fichiers" -ge "$attendus" || {
	echo "::error::$fichiers fichiers téléchargés sur $attendus, archive abandonnée"
	exit 1
}

# Une pièce jointe de release GitHub reste sous 2 Gio.
tar cf - -C "$dossier" . | age -R sauvegarde.age.pub |
	split -b 1900M - "$BUCKET.tar.age.part-"

{
	echo "fichiers=$fichiers"
	echo "taille=$(du -sh "$dossier" | cut -f1)"
	echo "quand=$(date -u +%Y-%m-%d-%H%M)"
} >>"$GITHUB_OUTPUT"
