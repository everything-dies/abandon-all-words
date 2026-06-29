#!/usr/bin/env python3
import json
import sys


def main():
    try:
        import spacy
    except ModuleNotFoundError as exc:
        raise SystemExit("missing Python dependency: spacy") from exc

    model = sys.argv[1] if len(sys.argv) > 1 else "en_core_web_sm"
    try:
        nlp = spacy.load(model)
    except OSError as exc:
        raise SystemExit(f"missing spaCy model: {model}") from exc

    payload = json.load(sys.stdin)
    docs = []
    for doc in nlp.pipe(payload["sentences"]):
        docs.append(
            {
                "text": doc.text,
                "tokens": [
                    {
                        "i": token.i,
                        "text": token.text,
                        "lemma": token.lemma_,
                        "pos": token.pos_,
                        "tag": token.tag_,
                        "dep": token.dep_,
                        "head": token.head.i,
                        "start": token.idx,
                        "end": token.idx + len(token.text),
                        "morph": str(token.morph),
                    }
                    for token in doc
                ],
            }
        )
    json.dump({"parser": "spacy", "model": model, "docs": docs}, sys.stdout, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()

