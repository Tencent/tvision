from collections import Counter, defaultdict
from difflib import SequenceMatcher
import json
import os
from pathlib import Path
import subprocess
import sys


def changed_files(baseline):
    diff = subprocess.check_output([
        "git", "diff", "--name-status", "-z", "--find-renames",
        "--diff-filter=AMRT", baseline, "HEAD", "--",
    ])
    entries = iter(diff.split(b"\0")[:-1])
    files = {}
    for status in entries:
        path = os.fsdecode(next(entries))
        if status.startswith(b"R"):
            files[os.fsdecode(next(entries))] = path
        else:
            files[path] = None if status == b"A" else path
    return files


def spelling_issues(root, paths, config):
    paths = [
        path for path in paths
        if path is not None and (root / path).is_file() and not (root / path).is_symlink()
    ]
    issues = []
    for start in range(0, len(paths), 128):
        batch = paths[start:start + 128]
        result = subprocess.run([
            "typos", "--isolated", "--force-exclude", "--hidden",
            "--config", str(config), "--format", "json", "--",
            *[f"./{path}" for path in batch],
        ], cwd=root, stdout=subprocess.PIPE)
        if result.returncode not in (0, 2):
            sys.stderr.buffer.write(result.stdout)
            result.check_returncode()
        for line in result.stdout.splitlines():
            issue = json.loads(line)
            if issue["type"] != "typo":
                raise RuntimeError(line.decode())
            issues.append(issue)
    return issues


def issue_keys(issue, root, path, file_lines):
    number = issue.get("line_num")
    key = (path, issue["typo"], number is None)
    if number is None:
        return key, None
    source = root / issue["path"]
    if source not in file_lines:
        file_lines[source] = source.read_bytes().split(b"\n")
    return key, file_lines[source][number - 1]


def new_issues(before, after, baseline, paths):
    file_lines = {}
    old_keys = Counter(
        issue_keys(issue, baseline, os.path.normpath(issue["path"]), file_lines)
        for issue in before
    )
    unmatched = defaultdict(list)
    current = Path.cwd()
    for issue in after:
        path = paths[os.path.normpath(issue["path"])]
        key, line = issue_keys(issue, current, path, file_lines)
        if old_keys[key, line]:
            old_keys[key, line] -= 1
        else:
            unmatched[key].append((issue, line))

    # Exact line matches preserve the location of new duplicate typos.
    # For edited lines, use the closest old context when choosing where to report.
    remaining = defaultdict(Counter)
    for (key, line), count in old_keys.items():
        if count:
            remaining[key][line] = count
    for key, candidates in unmatched.items():
        old_lines = remaining[key]
        old_count = sum(old_lines.values())
        if old_count >= len(candidates):
            continue
        if old_count:
            candidates.sort(
                key=lambda item: max(
                    SequenceMatcher(None, old_line, item[1]).ratio() for old_line in old_lines
                ),
                reverse=True,
            )
        for issue, _ in candidates[old_count:]:
            yield issue


def escape(value, property_value=False):
    value = value.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")
    return value.replace(":", "%3A").replace(",", "%2C") if property_value else value


def main():
    baseline = Path(sys.argv[1]).resolve()
    base_ref = subprocess.check_output(
        ["git", "-C", str(baseline), "rev-parse", "HEAD"], text=True
    ).strip()
    paths = changed_files(base_ref)
    config = Path(".github/workflows/typos-config.toml").resolve()
    before = spelling_issues(baseline, paths.values(), config)
    after = spelling_issues(Path.cwd(), paths, config)

    count = 0
    for issue in new_issues(before, after, baseline, paths):
        path = os.path.normpath(issue["path"])
        location = f"file={escape(path, property_value=True)}"
        if "line_num" in issue:
            location += f",line={issue['line_num']}"
        suggestions = ", ".join(issue["corrections"])
        message = f"{issue['typo']}: suggested spelling: {suggestions}"
        print(f"::error {location}::{escape(message)}")
        count += 1
    print(f"New spelling issues: {count}")
    return 1 if count else 0


if __name__ == "__main__":
    sys.exit(main())
