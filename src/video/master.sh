ffmpeg -y -hide_banner -loglevel error -i $1 -af "volume=2.3dB,alimiter=limit=0.84:attack=4:release=60:level=disabled" -ar 48000 -c:a pcm_s16le $2
ffmpeg -hide_banner -nostats -i $2 -af ebur128=peak=true:framelog=quiet -f null - 2>&1 | tail -14 | grep -E "I:|Peak:" 
