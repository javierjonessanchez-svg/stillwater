#!/bin/bash
# go.sh tag "lid:cam lid:cam ..." width samples : renders and inks several views, two at a time
S=/tmp/claude-0/s/939525370805/scratchpad; P=$S/ven/bin/python; cd "$(dirname "$0")"
one(){ $P model.py $S/b3/$1-$2-$3 $2 $4 $5 $3 >$S/b3/log-$2-$3 2>&1; $P ink.py $S/b3/$1-$2-$3 $S/b3/$1-$2-$3-ink.png || tail -5 $S/b3/log-$2-$3; }
export -f one; export S P
for v in $2;do echo "$1 ${v%%:*} ${v##*:} $3 $4";done | xargs -P2 -L1 bash -c 'one $0 $1 $2 $3 $4'
