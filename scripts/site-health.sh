#!/usr/bin/env bash
# Checks the live store's key pages and feeds. Prints a Markdown report and
# exits non-zero if anything fails. Used by .github/workflows/site-health.yml;
# also runnable locally: bash scripts/site-health.sh
set -u
BASE="${BASE_URL:-https://forgeline.live}"
fails=0
row() { echo "| $1 | $2 | $3 |"; }

echo "Checked $(TZ=Asia/Manila date '+%F %H:%M') Manila against $BASE"
echo
echo "| Check | Result | Detail |"
echo "|---|---|---|"

for path in / /shop /shipping /returns /checkout /track /products/foldable-laptop-stand /sitemap.xml /robots.txt; do
  code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "$BASE$path?health=$RANDOM")
  if [ "$code" = "200" ]; then row "$path" "ok" "200"; else row "$path" "**FAILED**" "HTTP $code"; fails=$((fails+1)); fi
done

for feed in google-us google-au; do
  body=$(curl -s --max-time 30 "$BASE/feeds/$feed.xml?health=$RANDOM")
  items=$(grep -c '<item>' <<<"$body")
  cats=$(grep -c 'google_product_category' <<<"$body")
  if [ "$items" -ge 1 ] && [ "$cats" -eq "$items" ]; then
    row "/feeds/$feed.xml" "ok" "$items items, all with a Google category"
  else
    row "/feeds/$feed.xml" "**FAILED**" "$items items, $cats with a Google category"; fails=$((fails+1))
  fi
done

# Pinterest feed: same items, but no google_product_category (Pinterest rejects it).
body=$(curl -s --max-time 30 "$BASE/feeds/pinterest-us.xml?health=$RANDOM")
items=$(grep -c '<item>' <<<"$body")
cats=$(grep -c 'google_product_category' <<<"$body")
if [ "$items" -ge 1 ] && [ "$cats" -eq 0 ]; then
  row "/feeds/pinterest-us.xml" "ok" "$items items, no Google category"
else
  row "/feeds/pinterest-us.xml" "**FAILED**" "$items items, $cats with a Google category"; fails=$((fails+1))
fi

echo
if [ "$fails" -eq 0 ]; then echo "All checks passed."; else echo "$fails check(s) failed. Pinterest and Google flag the shop if it stays down."; fi
exit "$fails"
