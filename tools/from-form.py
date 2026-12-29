"""Export filled rows of the v1 guide to a fresh CSV. Use your own saved PDF."""
import argparse
import csv
import io
import json
from pathlib import Path
import subprocess
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[1]
HEAD = (ROOT / "examples/blank.csv").read_text(encoding="utf8").strip().split(",")
DATA = HEAD[6:]


def export(path):
    pdf = PdfReader(path)
    if len(pdf.pages) != 9:
        raise ValueError("Use the complete nine-page PDF, saved with interactive fields.")
    values = pdf.get_form_text_fields() or {}
    desired = {"bench_kind", "bench_series", "run_kind", "run_series", "run_arm", "run_trial"}
    for mode, count, columns in (("bench", 16, DATA), ("run", 20, ["left"] + DATA)):
        desired.update(f"{mode}_{i}_{col}" for col in columns for i in range(1, count+1))
    if set(values) != desired:
        raise ValueError("The original 350 fields are required.")
    widgets = [r.get_object() for page in pdf.pages for r in page.get("/Annots", [])
               if r.get_object().get("/Subtype") == "/Widget"]
    if len(widgets) != 350 or {str(w["/T"]): str(w.get("/V", "")) for w in widgets} != {
            k: v or "" for k, v in values.items()}:
        raise ValueError("The form tree and its annotations do not agree.")
    v = {k: (s or "").strip() for k, s in values.items()}
    rows = []
    plan = list(csv.DictReader((ROOT / "examples/plan.csv").read_text().splitlines()))[:16]
    for i, item in enumerate(plan, start=1):
        data = [v[f"bench_{i}_{key}"] for key in DATA]
        if not any(data):
            continue
        if not v["bench_series"]:
            raise ValueError("Enter an ID on page 7.")
        rows.append(["bench", v["bench_series"] + "-" + item["block"], item["order"],
                     v["bench_kind"].lower(), item["arm"], 10, *data])
    for i in range(1, 21):
        data = [v[f"run_{i}_{key}"] for key in ["left"] + DATA]
        if not any(data):
            continue
        if not v["run_trial"].isascii() or not v["run_trial"].isdigit() or int(v["run_trial"]) < 1:
            raise ValueError("Enter the first attempt number on page 8.")
        rows.append(["run", v["run_series"], int(v["run_trial"])+i-1, v["run_kind"].lower(),
                     v["run_arm"].upper(), *data])
    if not rows:
        raise ValueError("No measurements. Unused sheets can stay blank.")
    buff = io.StringIO()
    wr = csv.writer(buff, lineterminator="\n")
    wr.writerow(HEAD)
    wr.writerows(rows)
    # Use exactly the web reader's validator before any row is written.
    checked = subprocess.run(["node", "-e",
        "const m=require('./src/log');try {process.stdout.write(m.write(m.read(require('fs').readFileSync(0,'utf8'))))}"
        "catch(e){console.error(e.message);process.exitCode=1}"],
        input=buff.getvalue(), cwd=ROOT, text=True, capture_output=True)
    if checked.returncode:
        raise ValueError(checked.stderr.strip() + " / check filled rows in order, including the header.")
    return checked.stdout, len(rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("form", type=Path)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    if args.destination.suffix.lower() != ".csv":
        parser.error("Supply a new .csv filename.")
    try:
        text, count = export(args.form)
        with args.destination.open("x", encoding="utf-8", newline="") as fh:
            fh.write(text)
    except (ValueError, OSError) as error:
        parser.error(str(error))
    print(count, "observations checked and saved.")
