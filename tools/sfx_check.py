"""sfx_check.py — does every sound belong to something that moves? One sheet: the picture around each sound.

  python3 tools/sfx_check.py <video or draft .mp4> <sfx-events.json> <out.jpg>      (Windows: py -3.13)

One row per sound: 10 and 4 frames before · the sound's frame (red) · 4 and 10 frames after. The thing named in "see" must land, hit,
open or drive past in the red picture. If nothing moves in the row, delete the sound.
"""
import io, json, subprocess, sys
from PIL import Image, ImageDraw


def grab(video, frame, w=200):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{max(0, frame + 0.5) / 30:.4f}', '-i', video, '-frames:v', '1', '-vf', f'scale={w}:-1',
                        '-f', 'image2pipe', '-c:v', 'png', '-'], capture_output=True)
    return Image.open(io.BytesIO(r.stdout)).convert('RGB') if r.stdout else Image.new('RGB', (w, w * 16 // 9))


def sheet(video, events, out):
    rows = []
    for e in events:
        f = int(e.get('frame', round(e.get('time', 0) * 30)))
        pics = [grab(video, f + d) for d in (-10, -4, 0, 4, 10)]
        w, h = pics[0].size
        row = Image.new('RGB', (w * 5, h + 22), 'white')
        for i, p in enumerate(pics):
            row.paste(p.resize((w, h)), (i * w, 22))
        d = ImageDraw.Draw(row)
        d.rectangle([2 * w, 22, 3 * w - 1, h + 21], outline='red', width=4)
        d.text((6, 5), f"frame {f}  {e['sfx']}:  {e.get('see') or e.get('why', '')}".encode('latin-1', 'replace').decode('latin-1'), fill='black')
        rows.append(row)
    img = Image.new('RGB', (rows[0].width, sum(r.height for r in rows)), 'white')
    y = 0
    for r in rows:
        img.paste(r, (0, y)); y += r.height
    img.save(out, quality=85)
    print(f'{len(rows)} sounds → {out}')


if __name__ == '__main__':
    ev = json.load(open(sys.argv[2], encoding='utf8'))
    sheet(sys.argv[1], ev, sys.argv[3]) if ev else print('no sounds: nothing to check')
