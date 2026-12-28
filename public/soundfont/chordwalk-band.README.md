# ChordWalk SoundFont (`chordwalk-band.sf2`)

Subset of **GeneralUser GS v2.0.3** by S. Christian Collins (`schristiancollins.com`), built specifically for ChordWalk's piano + band accompaniment to maximize acoustic quality while keeping PWA size and iPad RAM low (~9.2 MB).

## Included Presets
- `0:0` Grand Piano
- `0:4` Tine Electric Piano
- `0:24` Nylon Guitar
- `0:25` Steel Guitar
- `0:32` Acoustic Bass
- `0:33` Finger Bass
- `0:48` Fast Strings
- `128:0` Standard 1 (Drum Kit)
- Additional presets: Jazz Guitar (0:26), Tenor Sax (0:66), Tinker Bell (0:112), Brush (128:40)

## Rebuilding / Extending Presets
```bash
python3 scripts/trim-soundfont.py /path/to/GeneralUser-GS.sf2 public/soundfont/chordwalk-band.sf2 \
  --presets 0:0 0:4 0:24 0:25 0:26 0:32 0:33 0:48 0:66 0:112 128:0 128:40 \
  --name "ChordWalk Band (GeneralUser GS subset)" \
  --copyright "Subset of GeneralUser GS by S. Christian Collins"
```
