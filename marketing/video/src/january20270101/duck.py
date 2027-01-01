"""Apply three dB of ducking during each caption, with 150 ms ramps."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf

here = Path(__file__).resolve().parent
prefix = here.parents[1] / "public/audio/generated/youtube-short-20270101-calendar-rollover-01"
bed, rate = sf.read(f"{prefix}-music.wav")
t = np.arange(len(bed)) * 1000 / rate
duck = np.zeros(len(t))
for cue in json.loads((here / "captions/en.json").read_text()):
    start, end = cue["startMs"], cue["endMs"]
    duck = np.maximum(duck, np.interp(t, [start-150, start, end, end+150], [0, 1, 1, 0]))
sf.write(f"{prefix}-ducked.wav", bed * 10 ** (-3 * duck[:, None] / 20), rate)
