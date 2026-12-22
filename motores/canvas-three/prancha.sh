#!/bin/bash
# prancha.sh pasta saida.jpg colunas largura
L=$(mktemp); for f in $1/*.jpg; do echo "file '$PWD/$f'" >> $L; done; n=$(wc -l < $L); ffmpeg -v error -y -f concat -safe 0 -i $L -vf "scale=${4:-270}:-1,tile=$3x$(( (n+$3-1)/$3 ))" -frames:v 1 -update 1 $2
