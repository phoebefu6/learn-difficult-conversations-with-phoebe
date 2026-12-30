"""Python reference for the practice-room rules. Written from the rule list, not from the JS.

    python3 materials/dfc_reference.py > canon-python.json
    python3 materials/dfc_reference.py --audit      # the author's checks on the talks
"""
import json
import pathlib
import sys

TALKS = json.loads((pathlib.Path(__file__).resolve().parent / "talks.json").read_text())
WEIGHT = {"F": 40, "E": 30, "R": 30}
MOVE = {"J": -25, "L": 15, "Q": 10, "S": 5}


def play(lines):
    """lines: list of tag lists. Returns message, safety, agreed, outcome and the trace."""
    safety, landed, trace = 60, dict.fromkeys(WEIGHT, 0.0), []
    for turn, tags in enumerate(map(set, lines)):
        if "S" in tags:
            share = 0.0
        elif "J" in tags or safety < 40:
            share = 0.5
        else:
            share = 1.0
        for part in WEIGHT:
            if part in tags:
                landed[part] = max(landed[part], share)
        change = sum(v for k, v in MOVE.items() if k in tags)
        if tags & {"F", "E"}:
            change -= 5
        if turn and not tags & {"Q", "L"}:
            change -= 10
        safety = min(100, max(0, safety + change))
        trace.append([round(sum(WEIGHT[p] * landed[p] for p in WEIGHT)), safety])
    message = trace[-1][0]
    agreed = landed["R"] > 0 and message >= 60 and safety >= 40
    kind = "agreed" if agreed else "heard" if message >= 60 else "nice" if safety >= 40 else "broken"
    return {"message": message, "safety": safety, "agreed": agreed, "outcome": kind, "trace": trace}


def paths(talk, node="open", so_far=()):
    for i, opt in enumerate(talk["nodes"][node]["options"]):
        here = so_far + ((node, i, opt),)
        if opt["next"]:
            yield from paths(talk, opt["next"], here)
        else:
            yield here


def score(path):
    r = play([s[2]["tags"] for s in path])
    r["key"] = "".join(str(s[1] + 1) for s in path)
    return r


def policy(talk, want):
    """Follow one habit at every turn. want(option) is ranked; first best option wins."""
    node, out = "open", []
    while node:
        opts = talk["nodes"][node]["options"]
        i = max(range(len(opts)), key=lambda k: (want(opts[k]["tags"]), -k))
        out.append((node, i, opts[i]))
        node = opts[i]["next"]
    return score(out)


HABITS = {
    "soft": lambda t: int("S" in t),
    "blunt": lambda t: int("J" in t),
    "facts": lambda t: -9 if set(t) & set("JSLQ") else len(t),
}


def rank(r):
    return (r["agreed"], r["message"] + r["safety"])


def opening_kind(tags):
    return "soft" if "S" in tags else "blunt" if "J" in tags else "plain"


def canon():
    out = {"talks": {}, "all": {}, "opening": {}}
    every = []
    tot = dict.fromkeys(["agreed", "heard", "nice", "broken"], 0)
    op = {k: {"paths": 0, "agreed": 0} for k in ["plain", "soft", "blunt"]}
    for t in TALKS:
        ps = list(paths(t))
        rs = [score(p) for p in ps]
        n = dict.fromkeys(tot, 0)
        for p, r in zip(ps, rs):
            every.append(({g for s in p for g in s[2]["tags"]}, r["outcome"]))
            n[r["outcome"]] += 1
            tot[r["outcome"]] += 1
            k = op[opening_kind(p[0][2]["tags"])]
            k["paths"] += 1
            k["agreed"] += int(r["agreed"])
        top = max(map(rank, rs))
        out["talks"][t["id"]] = {
            "count": len(ps), "outcomes": n, "best": [r["key"] for r in rs if rank(r) == top],
            "habits": {h: policy(t, f) for h, f in HABITS.items()},
            "paths": {r["key"]: r for r in rs},
        }
    out["all"] = {"count": sum(tot.values()), "outcomes": tot}
    out["carried"] = {
        "broken_with_judgement": sum(1 for x in every if x[1] == "broken" and "J" in x[0]),
        "agreed_with_judgement": sum(1 for x in every if x[1] == "agreed" and "J" in x[0]),
        "agreed_with_question_or_listening": sum(1 for x in every if x[1] == "agreed" and x[0] & {"Q", "L"}),
    }
    out["opening"] = op
    return out


def audit():
    bad = 0
    c = canon()
    for t in TALKS:
        ps = list(paths(t))
        seen = {(s[0], s[1]) for p in ps for s in p}
        lines = {(k, i) for k, n in t["nodes"].items() for i in range(len(n["options"]))}
        best = c["talks"][t["id"]]["best"]
        size = {score(p)["key"]: sum(len(s[2]["text"]) for s in p) for p in ps}
        longest = max(size.values())
        r = c["talks"][t["id"]]
        checks = {
            "every line reachable": seen == lines,
            "one best path": len(best) == 1,
            "best is not all first options": "111" not in best,
            "best does not use one position throughout": all(len(set(b)) > 1 for b in best),
            "best is not the longest": all(size[b] < longest for b in best),
            "all four outcomes happen": all(v for v in r["outcomes"].values()),
            "always soft never lands": r["habits"]["soft"]["message"] < 60,
            "always blunt breaks safety": r["habits"]["blunt"]["safety"] < 40,
            "every node has a soft and a blunt line": all(
                any("S" in x["tags"] for x in n["options"]) and any("J" in x["tags"] for x in n["options"])
                for n in t["nodes"].values()),
        }
        rank_len = sorted(size.values(), reverse=True).index(size[best[0]]) + 1
        print(t["id"], r["count"], "paths", r["outcomes"], "best", best, "length rank", rank_len)
        for h, v in r["habits"].items():
            print("   ", h, v["key"], v["message"], v["safety"], v["outcome"], v["trace"])
        b = r["paths"][best[0]]
        print("    best", b["message"], b["safety"], b["trace"])
        for k, ok in checks.items():
            if not ok:
                bad += 1
                print("    FAIL", k)
    print(c["all"], c["opening"])
    print("audit:", "FAIL" if bad else "clean")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    audit() if "--audit" in sys.argv else print(json.dumps(canon(), sort_keys=True))
