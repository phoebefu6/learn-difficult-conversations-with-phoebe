"""Compare the Python canon with the page engine BY VALUE.

    python3 materials/compare-canon.py canon-python.json canon-node.json [--plant]

--plant raises one Python message value by 0.1 percent; the script must then FAIL.
"""
import json
import sys


def walk(a, b, path, bad, n):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k in a and k in b:
                walk(a[k], b[k], f"{path}.{k}", bad, n)
            else:
                bad.append(f"{path}.{k}: missing on one side")
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            bad.append(f"{path}: length {len(a)} and {len(b)}")
        for i, (x, y) in enumerate(zip(a, b)):
            walk(x, y, f"{path}[{i}]", bad, n)
    else:
        n[0] += 1
        if type(a) is bool or type(b) is bool or isinstance(a, str):
            same = a == b and type(a) is type(b)
        else:
            same = abs(a - b) <= 1e-6
        if not same:
            bad.append(f"{path}: {a} and {b}")


py, nd = (json.load(open(p)) for p in sys.argv[1:3])
if "--plant" in sys.argv:
    t = py["talks"]["fourth"]
    t["paths"][t["best"][0]]["message"] *= 1.001
bad, n = [], [0]
walk(py, nd, "", bad, n)
print(f"compared {n[0]} values, {len(bad)} mismatches")
for x in bad[:10]:
    print("  ", x)
sys.exit(1 if bad else 0)
