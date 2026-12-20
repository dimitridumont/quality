#!/bin/sh
cd "$CLAUDE_PROJECT_DIR" || exit 0
cat >/dev/null

base=$(git merge-base HEAD '@{upstream}' 2>/dev/null || git merge-base HEAD origin/HEAD 2>/dev/null || echo HEAD)
non_suivis=$(git ls-files -o --exclude-standard src supabase)
changes=$(git diff --name-only "$base" -- src supabase; echo "$non_suivis")
[ -z "$(echo "$changes" | tr -d '[:space:]')" ] && exit 0

empreinte=$({ git diff "$base" -- src supabase; echo "$non_suivis" | xargs cat 2>/dev/null; } | shasum | cut -d' ' -f1)
dossier=$(git rev-parse --git-dir)
repere="$dossier/claude-verifie"
dernier_echec="$dossier/claude-echec"

[ "$empreinte" = "$(cat "$repere" 2>/dev/null)" ] && exit 0

if [ "$empreinte" = "$(cat "$dernier_echec" 2>/dev/null)" ]; then
	echo "Typage, lint ou tests toujours en échec, et le code n'a pas changé depuis." >&2
	exit 1
fi

echec() {
	echo "$empreinte" > "$dernier_echec"
	echo "$1 échoue. Corrige avant d'annoncer le travail :" >&2
	echo "$2" | tail -40 >&2
	exit 2
}

modifies=$({ git diff --name-only --diff-filter=d "$base" -- src; git ls-files -o --exclude-standard src; } | grep -E '\.(js|jsx|mjs|ts|tsx|mts|cts)$')

sortie=$(npx tsc --noEmit -p . 2>&1) || echec "Le typage (tsc)" "$sortie"
if [ -n "$modifies" ]; then
	sortie=$(echo "$modifies" | xargs npx eslint 2>&1) || echec "Le lint (eslint)" "$sortie"
fi
sortie=$(npm test --if-present 2>&1) || echec "Les tests unitaires (npm test)" "$sortie"

echo "$empreinte" > "$repere"
exit 0
