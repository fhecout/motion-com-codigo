#!/bin/bash
# prancha.sh pasta saida.jpg colunas [largura]
montage() { :; }; n=$(ls "$1"/*.jpg | wc -l); c=${3:-6}; w=${4:-320}; r=$(( (n+c-1)/c ))
ffmpeg -v error -y -pattern_type glob -i "$1/*.jpg" -vf "scale=$w:-2,pad=iw+6:ih+6:3:3:0x3060a0,tile=${c}x${r}" -frames:v 1 -q:v 3 "$2"
