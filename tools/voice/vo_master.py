"""vo_master.py — the delivered voiceover, the SAME level and quality on every video.

"each video are getting different volume of vo or quality" -> every voiceover ships at
-16 LUFS integrated, true peak -1.5 dB, 48 kHz mono, 24-bit WAV. Linear two-pass loudnorm (no pumping),
a gentle 70 Hz highpass only. NO afftdn / denoise: ElevenLabs voices are already clean and the denoiser
adds the warbly "radio" artefact.

Usage: python3 tools/voice/vo_master.py <in.wav|mp3> <out.wav>
"""
import json, re, subprocess, sys

TARGET_I, TARGET_TP, TARGET_LRA = -16.0, -1.5, 11.0


def master(src, dst):
    pre = 'highpass=f=70'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af',
                        f'{pre},loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True, check=True)
    m = json.loads(re.findall(r'\{[^{}]*\}', r.stderr)[-1])
    af = (f"{pre},loudnorm=I={TARGET_I}:TP={TARGET_TP}:LRA={TARGET_LRA}:linear=true"
          f":measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-af', af, '-ar', '48000', '-ac', '1', '-c:a', 'pcm_s24le', dst], check=True)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', dst, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True)
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]
    print(f'voiceover → {dst}  ({i} LUFS, target {TARGET_I})')


if __name__ == '__main__':
    master(sys.argv[1], sys.argv[2])
