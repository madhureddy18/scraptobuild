# myth.scale code-3D engine (from ChatGPT's Karna film, extended)
C++ CPU renderer: every frame drawn by code (no AI video, no credits). Based on the source ChatGPT GPT-6.3 shared
for "Karna's Last Day 3D" (15 Dec 2026), extended with Hanuman (id 8), Sita (9), rakshasa (10), Lanka towers,
fire (cool/blue mode), ocean, Ashokavana. First reel: Lanka Dahanam (lanka.h + myth.h, shots.h = shot times).

Build + render (2 cores: ~0.35 s per 1080p frame):
  g++ -fopenmp -ffast-math -O3 -march=native -w main.cpp -o film
  OMP_NUM_THREADS=2 ./film 1080 <first frame> <count> | ffmpeg -f rawvideo -pix_fmt rgb24 -s 1080x1920 -framerate 24 -i - \
    -vf "scale=out_range=tv:out_color_matrix=bt709" -c:v libx264 -preset veryfast -crf 17.5 -pix_fmt yuv420p out.mp4
Preview one frame: ./film 300 <frame> 1 | ffmpeg -f rawvideo -pix_fmt rgb24 -s 300x533 -i - -frames:v 1 f.png
Run in this folder (needs sky0-2.dat). Voices: studio/voices/stb_lankadahanam_te.json. Captions: caps.ass.
