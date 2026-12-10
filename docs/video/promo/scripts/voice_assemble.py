"""Build one narration clip per section from the phrase plan made by align.py.
    python3 assemble.py <wav dir> <plan dir> <out dir>
Each phrase is cut with a little room either side, eased in and out, retimed if the plan says so, and
placed at its start. The whole clip is then levelled to about -16 LUFS, like the reference clips."""
import json, re, subprocess, sys
wavs, plans, out = sys.argv[1:4]
PRE, POST = 0.05, 0.09
CLEAN = 'highpass=f=75,afftdn=nr=6:nf=-55:tn=1'
durs = {}
for n in range(1, 11):
    k = f's{n:02d}'
    plan = json.load(open(f'{plans}/{k}.json'))
    items, lead = plan['items'], plan['ref_lead']
    parts, labels = [f'[0:a]{CLEAN},asplit={len(items)}' + ''.join(f'[i{j}]' for j in range(len(items)))], []
    for j, it in enumerate(items):
        a = it['src_start'] - PRE
        b = it['src_end'] + POST
        if j > 0: a = max(a, (items[j - 1]['src_end'] + it['src_start']) / 2)
        if j + 1 < len(items): b = min(b, (it['src_end'] + items[j + 1]['src_start']) / 2)
        t = it['tempo']
        at = max(0.0, lead + it['out_start'] - (it['src_start'] - a) / t)
        length = b - a
        chain = f'[i{j}]atrim=start={a:.3f}:end={b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={length - 0.05:.3f}:d=0.05'
        if abs(t - 1) > 0.004: chain += f',atempo={t:.3f}'
        chain += f',adelay={int(round(at * 1000))}:all=1[p{j}]'
        parts.append(chain); labels.append(f'[p{j}]')
    mix = ''.join(labels) + (f'amix=inputs={len(items)}:normalize=0:dropout_transition=0' if len(items) > 1 else 'anull')
    parts.append(mix + ',acompressor=threshold=-22dB:ratio=2.5:attack=8:release=140:makeup=2,apad=pad_dur=0.2[m]')
    tmp = f'{out}/{k}.mix.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{wavs}/{k}.wav', '-filter_complex', ';'.join(parts), '-map', '[m]', '-ar', '48000', '-ac', '1', tmp], check=True)
    # two-pass loudness: measure, then one linear gain, so the level does not pump inside a clip
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', tmp, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    m = json.loads(re.search(r'\{[^{}]*"input_i"[^{}]*\}', r).group(0))
    af = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
          f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,alimiter=limit=0.84:level=false,aresample=48000")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', af, '-ac', '1', f'{out}/{k}.norm.wav'], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{out}/{k}.norm.wav'], capture_output=True, text=True).stdout)
    durs[k] = round(d, 2)
    print(k, 'in', m['input_i'], 'LUFS  dur', durs[k], ' speech ends', round(lead + plan['end'], 2), ' max', plan['max_len'])
json.dump(durs, open(f'{out}/durations.json', 'w'))
