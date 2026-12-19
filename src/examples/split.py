import csv
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path


def count_words(path):
    """The work for one piece. Change this to what you need."""
    return path.name, len(path.read_text(encoding="utf-8").split())


if __name__ == "__main__":
    # Put your text files in a folder called "documents".
    files = sorted(Path("documents").glob("*.txt"))
    if not files:
        raise SystemExit("No .txt files found in the documents folder.")

    with ProcessPoolExecutor() as workers:
        results = list(workers.map(count_words, files))

    with open("summary.csv", "w", newline="", encoding="utf-8") as out:
        writer = csv.writer(out)
        writer.writerow(["file", "words"])
        writer.writerows(results)

    print(f"Done: {len(results)} files, saved in summary.csv")
