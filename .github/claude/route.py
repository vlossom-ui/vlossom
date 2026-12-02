import json
import os
import re
import subprocess
from pathlib import Path

env = os.environ
event = json.loads(Path(env["GITHUB_EVENT_PATH"]).read_text())
repo = env["GITHUB_REPOSITORY"]


def api(path):
    output = subprocess.check_output(["gh", "api", f"repos/{repo}/{path}"])
    return json.loads(output)


def route():
    actor = event["sender"]["login"]
    permission = api(f"collaborators/{actor}/permission")["permission"]
    if permission not in {"admin", "maintain", "write"}:
        return
    comment = event.get("comment", {})
    if comment and not re.match(r"^@claude\b", comment["body"], re.I):
        return
    thread = (event.get("issue") or event["pull_request"])["number"]
    pr = event.get("pull_request")
    if event.get("issue", {}).get("pull_request"):
        pr = api(f"pulls/{thread}")
    if pr:
        branch = pr["head"]["ref"]
        match = re.fullmatch(r"ai/issue-([1-9]\d*)", branch)
        if (not match or pr["head"]["repo"]["full_name"] != repo
                or pr["state"] != "open"):
            return
        number = int(match[1])
    else:
        number = thread
    issue = api(f"issues/{number}")
    if issue["state"] != "open" or "agent:start" not in {x["name"] for x in issue["labels"]}:
        return
    branch = f"ai/issue-{number}"
    milestone = issue.get("milestone") or {}
    versions = re.findall(r"(?<![\w.])v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)(?![\w.])", milestone.get("title", ""))
    if len(versions) != 1:
        raise SystemExit(f"Issue #{number} needs a milestone with one release version.")
    target = f"release/{versions[0]}"
    if pr and pr["base"]["ref"] != target:
        raise SystemExit(f"The PR base differs from the issue milestone ({target}).")
    heads = api(f"git/matching-refs/heads/{branch}")
    previous = next((x["object"]["sha"] for x in heads if x["ref"] == f"refs/heads/{branch}"), "")
    if previous:
        existing_pr = api(f"pulls?head={repo.split('/')[0]}:{branch}&state=open")
        if any(p["base"]["ref"] != target for p in existing_pr):
            raise SystemExit(f"Existing PR base differs from the issue milestone ({target}).")
        if existing_pr and event["action"] == "labeled":
            return
    base = api(f"git/ref/heads/{target}")["object"]["sha"]
    comments = api(f"issues/{number}/comments?per_page=100")
    request = {
        "issue": number, "title": issue["title"], "description": issue["body"],
        "discussion": [x["body"] for x in comments],
        "feedback": {k: comment[k] for k in ("body", "path", "line", "diff_hunk") if k in comment},
    }
    Path(env["RUNNER_TEMP"], "request.json").write_text(json.dumps(request, ensure_ascii=False))
    with open(env["GITHUB_OUTPUT"], "a") as out:
        for key, value in dict(issue=number, thread=thread, base=base, target=target, milestone=milestone["number"], start=previous or base, existing=previous).items():
            print(f"{key}={value}", file=out)


route()
