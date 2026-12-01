"""Reads `dumpsys gfxinfo <pkg> framestats` on stdin and prints, for the
window that drew the most frames (the sheet while it slides), how many frames
it drew and the rate over that span. Frames more than 100 ms apart end the span."""
import sys

label = sys.argv[1] if len(sys.argv) > 1 else ''
windows, current, header = {}, None, None
for line in sys.stdin:
    line = line.strip()
    if line.startswith('Window:'):
        current = line.split(':', 1)[1].strip()
    elif line.startswith('Flags,'):
        header = line.split(',')
    elif header and current and line and line[0].isdigit() and ',' in line:
        cols = dict(zip(header, line.split(',')))
        if cols.get('Flags') == '0':  # skip frames flagged as not drawn normally
            windows.setdefault(current, []).append(int(cols['IntendedVsync']))

best = None
for name, vsyncs in windows.items():
    vsyncs.sort()
    # Longest run of frames with no gap over 100 ms.
    runs, run = [], [vsyncs[0]] if vsyncs else []
    for t in vsyncs[1:]:
        if t - run[-1] > 100_000_000:
            runs.append(run)
            run = [t]
        else:
            run.append(t)
    if run:
        runs.append(run)
    for r in runs:
        if best is None or len(r) > len(best[1]):
            best = (name, r)

if not best or len(best[1]) < 2:
    print(f'{label}: no frames')
else:
    name, r = best
    span = (r[-1] - r[0]) / 1e9
    print(f'{label}: {len(r)} frames in {span * 1000:.0f} ms = {(len(r) - 1) / span:.0f} fps ({name.split("/")[-1]})')
