#!/usr/bin/env python3
"""Hand a repo's own settings back into a freshly composed dependabot.yml.

The template owns POLICY -- which groups exist, what they cover, what is ignored.
The repo owns OPERATIONS -- where its packages live, how often to look, how many
PRs at once. Copying the template wholesale destroyed the second category: it
would flatten charter's cargo `directories: [/core, /linux]` to `directory: /`,
a path with no Cargo.toml, silently un-managing the tree the cargo fragment was
added to cover.

The repo also keeps what the template says nothing about:
- its `ignore` rules for an ecosystem whose fragment has none. Where the fragment
  does have some, they are the whole list, so lifting a rule there lifts it
  everywhere.
- a second entry for the same ecosystem, and ecosystems without a fragment.

This patches the composed TEXT rather than re-serialising it. A yaml round-trip
would drop every comment in the file, and those comments are the only record of
why the peer-locked families are grouped at all -- which is exactly the
knowledge whose absence let this bug recur across four repos.

What is inside `groups` and `commit-message`, and a schedule's day and time, still
comes from the template. A repo that needs its own goes in hands-off-repos.txt.

Usage: merge-local.py <existing.yml> <composed.yml>   (edits composed.yml)
If a whole entry or setting would be lost it says which, exits non-zero and leaves
the composed file as it was. That file is then not fit to commit.
"""
import sys, re, pathlib

try:
    import yaml
except ImportError:
    sys.exit("  merge-local.py needs PyYAML; without it every repo-local setting would be lost")

# Scalar operational keys safe to carry over. Deliberately excludes `groups`:
# that is the policy the template exists to enforce.
SCALAR_KEYS = ("open-pull-requests-limit", "target-branch")


def split(text):
    """Return the text before the first entry, and the lines of each entry.

    The comment directly above an entry belongs to it."""
    lines = text.splitlines(keepends=True)
    starts = []
    for i, l in enumerate(lines):
        if re.match(r"^  - package-ecosystem:\s*\S+", l):
            while re.match(r"^\s*#", lines[i - 1]):
                i -= 1
            starts.append(i)
    starts.append(len(lines))
    return "".join(lines[:starts[0]]), [lines[a:b] for a, b in zip(starts, starts[1:])]


def section(entry, key):
    """Return the start and end line of a key of an entry.

    The comment directly above the key belongs to it."""
    start = next(i for i, l in enumerate(entry) if l.startswith(f"    {key}:"))
    end = start + 1
    while end < len(entry) and not re.match(r"^ {0,4}\S", entry[end]):
        end += 1
    while re.match(r"^    #", entry[start - 1]):
        start -= 1
    return start, end


def watched(u):
    return u.get("directories") or [u.get("directory")]


def hand_back(t, seg, p, own, notes):
    """Return the template's entry with the settings of the repo's entry in it.

    `t` and `p` are the two entries as data, `seg` and `own` the same as lines."""
    eco = p["package-ecosystem"]

    # directory / directories: the two are alternatives, so replace as a pair.
    if "directories" in p or "directory" in p:
        want = (["    directories:\n"] + [f"      - {d!r}\n".replace("'", '"') for d in p["directories"]]
                if "directories" in p else
                [f'    directory: "{p["directory"]}"\n'])
        kept = []
        skipping = False
        for l in seg:
            if re.match(r"^    directory:", l) or re.match(r"^    directories:", l):
                skipping = True
                continue
            if skipping:
                if re.match(r"^      - ", l):
                    continue
                skipping = False
            kept.append(l)
        # Re-insert directly after the package-ecosystem line.
        # Only report an actual change; re-stating an identical "/" is noise
        # that makes the real overrides harder to spot in the run output.
        before = "".join(l for l in seg if re.match(r"^    director(y|ies):", l)
                         or re.match(r"^      - ", l))
        seg = [kept[0]] + want + kept[1:]
        if before.split() != "".join(want).split():
            cur = p.get("directories") or p.get("directory")
            notes.append(f"{eco}.directory={cur!r}")

    # schedule.interval
    if isinstance(p.get("schedule"), dict) and "interval" in p["schedule"]:
        iv = p["schedule"]["interval"]
        for i, l in enumerate(seg):
            if re.match(r"^      interval:", l):
                if l.split(":", 1)[1].strip() != iv:
                    notes.append(f"{eco}.schedule={iv}")
                seg[i] = f"      interval: {iv}\n"
                break

    for key in SCALAR_KEYS:
        if key not in p:
            continue
        for i, l in enumerate(seg):
            if re.match(rf"^    {re.escape(key)}:", l):
                if l.split(":", 1)[1].strip() != str(p[key]):
                    notes.append(f"{eco}.{key}={p[key]}")
                seg[i] = f"    {key}: {p[key]}\n"
                break

    if "ignore" not in t:
        if "ignore" in p:
            start, end = section(own, "ignore")
            at = section(seg, "groups")[0]
            seg[at:at] = own[start:end]
            notes.append(f"{eco}.ignore")
    else:
        names = [r.get("dependency-name") for r in t["ignore"]]
        for r in p.get("ignore", []):
            if r.get("dependency-name") not in names:
                print(f"  dropped {eco}.ignore {r.get('dependency-name')}: the template has no such rule")
    return seg


def lost(old, new, template):
    """Name what the repo's own file had and the merged one lacks."""
    ruled = [t["package-ecosystem"] for t in template["updates"] if "ignore" in t]
    gone = sorted(set(old) - set(new))
    for u in old["updates"]:
        eco = u["package-ecosystem"]
        m = next((m for m in new["updates"]
                  if m["package-ecosystem"] == eco and watched(m) == watched(u)), None)
        if m is None:
            gone.append(f"{eco} in {watched(u)}")
            continue
        gone += [f"{eco}.{k}" for k in u
                 if k not in m or (k == "ignore" and eco not in ruled and m[k] != u[k])]
    return gone


def main(existing_path, composed_path):
    existing, composed = pathlib.Path(existing_path), pathlib.Path(composed_path)
    if not existing.is_file():
        return
    try:
        old = yaml.safe_load(existing.read_text()) or {}
    except yaml.YAMLError as e:
        sys.exit(f"  cannot read the repo's own file: {e}")
    if not old.get("updates"):
        return

    text = composed.read_text()
    template = yaml.safe_load(text)
    head, entries = split(text)
    _, own_entries = split(existing.read_text().rstrip() + "\n")
    if len(own_entries) != len(old["updates"]):
        sys.exit("  the repo's own file is not laid out like the template")

    # The first entry of each ecosystem gets the template's policy. A further one,
    # or one for an ecosystem the template lacks, stays as the repo wrote it.
    known = [t["package-ecosystem"] for t in template["updates"]]
    first, others, notes = {}, [], []
    for p, own in zip(old["updates"], own_entries):
        eco = p["package-ecosystem"]
        if eco in known and eco not in first:
            first[eco] = p, own
        else:
            others.append((eco, own))
            notes.append(f"{eco} in {watched(p)}")

    merged = []
    for t, seg in zip(template["updates"], entries):
        eco = t["package-ecosystem"]
        if eco in first:
            seg = hand_back(t, seg, *first[eco], notes)
        merged += [seg] + [own for e, own in others if e == eco]
    merged += [own for e, own in others if e not in known]
    result = head + "\n".join("".join(m).rstrip() + "\n" for m in merged)

    try:
        gone = lost(old, yaml.safe_load(result), template)
    except yaml.YAMLError as e:
        sys.exit(f"  the merged file does not parse: {e}")
    if gone:
        sys.exit("  would lose " + ", ".join(gone))

    composed.write_text(result)
    if notes:
        print("  kept repo-local: " + ", ".join(notes))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
