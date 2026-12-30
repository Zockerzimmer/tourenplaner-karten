#!/usr/bin/env bash
# Baut Karten aus OpenStreetMap-Daten. Aufruf: bash bau.sh <gebiet> [<gebiet> ...]   Gebiet: basis oder Kuerzel aus laender.js
# Ergebnis: aus/<gebiet>.json und die Kartendateien daneben. Schon vorhandene Zwischendateien werden nicht noch einmal erzeugt.
set -euo pipefail
cd "$(dirname "$0")"; mkdir -p pbf pak tag auto schild rast spur orte adr hoehe aus log
cp -n fest/*.gr pak/ 2>/dev/null || true; cp -n fest/tag/* tag/ 2>/dev/null || true
WO=https://download.geofabrik.de
laden(){ local n=$1 p w s; p=$(node pfade.js "$n"); [ -f "pbf/$n.osm.pbf" ] && return
 for w in 30 60 180 420 900 5; do curl -fsSL --retry 3 -o "pbf/$n.teil" "$WO/$p-latest.osm.pbf" || { echo "$n: neuer Versuch in $w s"; sleep $w; continue; }
  s=$(curl -fsSL --retry 3 "$WO/$p-latest.osm.pbf.md5" | cut -d' ' -f1) || s=; [ "$s" = "$(md5sum "pbf/$n.teil" | cut -d' ' -f1)" ] && { mv "pbf/$n.teil" "pbf/$n.osm.pbf"; return; }; sleep $w; done
 echo "FEHLER: $n laesst sich nicht vollstaendig laden"; return 1; }
lies(){ local x; for x in "${@:2}"; do node --max-old-space-size=7000 "$x.js" "$1" >> "log/$1.txt" 2>&1 || { echo "FEHLER: $x $1"; tail -n 5 "log/$1.txt"; return 1; }; done; }
for g in "$@"; do
 for n in $(node pfade.js --quellen "$g"); do
  if [ "$g" = basis ]; then f=log/$n.basis.gut; else f=log/$n.gut; fi; [ -f "$f" ] && continue; laden "$n"
  if [ "$g" = basis ]; then ln -sf "$n.osm.pbf" "pbf/$n.pbf"; lies "$n" pbflesen auto_lesen schild_lesen rast_lesen spuren_lesen orte_lesen adr_lesen
  else lies "$n" landlesen $([ -f "pak/$(node -p "require('./laender.js')['$g'].g").gr" ] || echo landgrenze) landwasser landkueste auto_lesen schild_lesen rast_lesen spuren_lesen orte_lesen adr_lesen; fi
  rm -f "pbf/$n.osm.pbf" "pbf/$n.pbf"; touch "$f"; echo "gelesen $n"; done
 if [ "$g" = basis ]; then [ -f tag/elev.bin ] || node elev3.js; o=grund
 else e=$(node -p "require('./laender.js')['$g'].e"); [ -f "pak/$e.bin" ] || node landhoehe.js "$g"; node --max-old-space-size=6000 landbeil.js "$g"; o=$g; fi
 node --max-old-space-size=12000 mkland.js "$g" > "log/bau-$g.txt" || { tail -n 5 "log/bau-$g.txt"; exit 1; }
 node --max-old-space-size=6000 spuren_pak.js "$g"; node --max-old-space-size=6000 schild_pak.js "$g"; node --max-old-space-size=6000 orte_pak.js "$o"; node --max-old-space-size=6000 adr_pak.js "$o"; node --max-old-space-size=6000 mkhoehe.js "$o"
 node --max-old-space-size=6000 fertig.js "$g"
done
