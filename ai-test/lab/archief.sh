#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
mkdir -p ../lokaal
tmp=$(mktemp ../lokaal/archief.XXXXXX)
trap 'rm -f "$tmp"' EXIT
[[ $(oc whoami --show-server) == https://api.sno.lab.vdzon.com:6443 ]]
oc -n hkh get deployment backend -o name >/dev/null
oc -n postgres-production exec -i postgres-0 -c postgres -- psql -XqAt -U postgres -d hkh_prod -v ON_ERROR_STOP=1 > "$tmp" <<'SQL'
BEGIN READ ONLY;
SET LOCAL statement_timeout='45s';
SELECT json_build_object('id',i.collection||'/'||i.ident,'title',i.title,'year',i.year,
 'description',coalesce(nullif(i.description,''),i.search_text),'text',i.document_text,'summary',c.summary)
FROM collection_item i LEFT JOIN document_card c ON c.collection=i.collection AND c.ident=i.ident AND c.error IS NULL
WHERE current_database()='hkh_prod' AND i.collection IN ('archief','beeldbank','artikelen','library','objecten','transcripties','bidprent')
AND i.search_text<>''
ORDER BY i.collection,i.ident;
ROLLBACK;
SQL
test -s "$tmp"
mv "$tmp" ../lokaal/archief.jsonl
wc -l ../lokaal/archief.jsonl
