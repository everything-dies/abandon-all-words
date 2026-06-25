from __future__ import annotations

import argparse
import json
import re
import sys
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from importlib import metadata
from typing import Any, Optional, Protocol, TextIO

JsonObject = dict[str, object]


@dataclass(frozen=True)
class SentenceInput:
    id: str
    text: str


@dataclass(frozen=True)
class Request:
    request_id: str
    sentences: Sequence[SentenceInput]


@dataclass(frozen=True)
class ToolConfig:
    backend: str
    benepar_model: str
    spacy_model: str


class Backend(Protocol):
    def analyze(self, sentences: Sequence[SentenceInput]) -> JsonObject: ...


def main(argv: Optional[Sequence[str]] = None) -> int:
    options = parse_args(argv)
    backend = backend_for(
        ToolConfig(
            backend=options.backend,
            benepar_model=options.benepar_model,
            spacy_model=options.spacy_model,
        )
    )
    stream_requests(StreamInput(stdin=sys.stdin, stdout=sys.stdout, backend=backend))

    return 0


def parse_args(argv: Optional[Sequence[str]]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="AAW raw linguistics JSON-lines worker")
    parser.add_argument("--backend", choices=["spacy-benepar", "fixture"], default="spacy-benepar")
    parser.add_argument("--spacy-model", default="en_core_web_sm")
    parser.add_argument("--benepar-model", default="benepar_en3")

    return parser.parse_args(argv)


def backend_for(config: ToolConfig) -> Backend:
    return FixtureBackend() if config.backend == "fixture" else SpacyBeneparBackend(config)


def stream_requests(input: StreamInput) -> None:
    rows = (
        handle_request(line=line, backend=input.backend) for line in input.stdin if line.strip()
    )
    for row in rows:
        input.stdout.write(f"{json.dumps(row, ensure_ascii=False, sort_keys=True)}\n")
        input.stdout.flush()


@dataclass(frozen=True)
class StreamInput:
    stdin: TextIO
    stdout: TextIO
    backend: Backend


def handle_request(line: str, backend: Backend) -> JsonObject:
    try:
        payload = parse_payload(line)
        return {
            **backend.analyze(payload.sentences),
            "requestId": payload.request_id,
        }
    except Exception as error:
        return {
            "diagnostics": [
                {
                    "code": "linguistics.worker.error",
                    "message": str(error),
                    "severity": "error",
                }
            ],
            "requestId": "unknown",
            "schemaVersion": "linguistics/raw/v0",
            "sentences": [],
            "tool": {
                "backend": "error",
            },
        }


def parse_payload(line: str) -> Request:
    payload = json.loads(line)

    if not isinstance(payload, dict):
        raise ValueError("Request must be a JSON object.")

    request_id = payload.get("requestId")
    sentences = payload.get("sentences")

    if not isinstance(request_id, str) or not isinstance(sentences, list):
        raise ValueError("Request must include requestId and sentences.")

    return Request(
        request_id=request_id,
        sentences=[sentence_input(value) for value in sentences],
    )


def sentence_input(value: object) -> SentenceInput:
    if not isinstance(value, dict):
        raise ValueError("Sentence entries must be JSON objects.")

    sentence_id = value.get("id")
    text = value.get("text")

    if not isinstance(sentence_id, str) or not isinstance(text, str):
        raise ValueError("Sentence entries must include string id and text.")

    return SentenceInput(id=sentence_id, text=text)


class FixtureBackend:
    def analyze(self, sentences: Sequence[SentenceInput]) -> JsonObject:
        return {
            "diagnostics": [],
            "schemaVersion": "linguistics/raw/v0",
            "sentences": [fixture_sentence(sentence) for sentence in sentences],
            "tool": {
                "backend": "fixture",
                "beneparModel": "fixture",
                "spacyModel": "fixture",
                "versions": {},
            },
        }


class SpacyBeneparBackend:
    _nlp: Any
    _tool: JsonObject

    def __init__(self, config: ToolConfig) -> None:
        self._nlp = load_spacy_benepar(config)
        self._tool = {
            "backend": "spacy-benepar",
            "beneparModel": config.benepar_model,
            "spacyModel": config.spacy_model,
            "versions": {
                "benepar": version_for("benepar"),
                "spacy": version_for("spacy"),
            },
        }

    def analyze(self, sentences: Sequence[SentenceInput]) -> JsonObject:
        return {
            "diagnostics": [],
            "schemaVersion": "linguistics/raw/v0",
            "sentences": [
                spacy_sentence(sentence=sentence, doc=doc)
                for sentence, doc in zip(
                    sentences, self._nlp.pipe([item.text for item in sentences])
                )
            ],
            "tool": self._tool,
        }


def load_spacy_benepar(config: ToolConfig) -> Any:
    import spacy

    __import__("benepar")
    nlp = spacy.load(config.spacy_model, disable=["ner"])

    if "benepar" not in nlp.pipe_names:
        nlp.add_pipe("benepar", config={"model": config.benepar_model})

    return nlp


def spacy_sentence(sentence: SentenceInput, doc: Any) -> JsonObject:
    spans = list(doc.sents)
    span = spans[0] if spans else doc[:]
    tokens = list(span)
    token_ids = {int(token.i): index for index, token in enumerate(tokens)}

    return {
        "constituency": constituency_for(span),
        "diagnostics": multiple_sentence_diagnostics(sentence=sentence, spans=spans),
        "id": sentence.id,
        "text": sentence.text,
        "tokens": [
            spacy_token(SpacyTokenInput(token=token, token_ids=token_ids)) for token in tokens
        ],
    }


def multiple_sentence_diagnostics(
    sentence: SentenceInput, spans: Sequence[object]
) -> list[JsonObject]:
    return (
        []
        if len(spans) <= 1
        else [
            {
                "code": "linguistics.worker.multiple_sentences",
                "message": f"Input {sentence.id} produced {len(spans)} spaCy sentences.",
                "severity": "warn",
            }
        ]
    )


def spacy_token(input: SpacyTokenInput) -> JsonObject:
    token = input.token
    head_index = input.token_ids.get(int(token.head.i))
    start = int(token.idx)

    return {
        "deprel": str(token.dep_),
        "head": None if token.head == token else head_index,
        "index": int(token.i),
        "lemma": str(token.lemma_),
        "morph": dict(token.morph.to_dict()),
        "pos": str(token.pos_),
        "span": {
            "end": start + len(str(token.text)),
            "start": start,
        },
        "tag": str(token.tag_),
        "text": str(token.text),
    }


@dataclass(frozen=True)
class SpacyTokenInput:
    token: Any
    token_ids: Mapping[int, int]


def constituency_for(span: object) -> object:
    extension = getattr(span, "_", None)
    parse_string = getattr(extension, "parse_string", None)

    return None if parse_string is None else {"format": "ptb", "parse": str(parse_string)}


def fixture_sentence(sentence: SentenceInput) -> JsonObject:
    parts = fixture_parts(sentence.text)

    return {
        "constituency": {
            "format": "ptb",
            "parse": fixture_parse(parts),
        },
        "diagnostics": [],
        "id": sentence.id,
        "text": sentence.text,
        "tokens": [
            fixture_token(FixtureTokenInput(index=index, part=part, root=index == 0))
            for index, part in enumerate(parts)
        ],
    }


def fixture_parts(text: str) -> list[FixturePart]:
    return [
        FixturePart(text=match.group(0), start=match.start(), end=match.end())
        for match in re.finditer(r"\w+|[^\w\s]", text, re.UNICODE)
    ]


@dataclass(frozen=True)
class FixturePart:
    text: str
    start: int
    end: int


def fixture_token(input: FixtureTokenInput) -> JsonObject:
    punct = re.fullmatch(r"[^\w\s]", input.part.text, re.UNICODE) is not None

    return {
        "deprel": "punct" if punct else ("root" if input.root else "dep"),
        "head": None if input.root else 0,
        "index": input.index,
        "lemma": input.part.text.lower(),
        "morph": {},
        "pos": "PUNCT" if punct else "X",
        "span": {
            "end": input.part.end,
            "start": input.part.start,
        },
        "tag": "." if punct else "XX",
        "text": input.part.text,
    }


@dataclass(frozen=True)
class FixtureTokenInput:
    index: int
    part: FixturePart
    root: bool


def fixture_parse(parts: Sequence[FixturePart]) -> str:
    children = " ".join(f"(TOK {escape_ptb(part.text)})" for part in parts)

    return f"(S {children})"


def escape_ptb(value: str) -> str:
    return value.replace("(", "-LRB-").replace(")", "-RRB-")


def version_for(package: str) -> str:
    try:
        return metadata.version(package)
    except metadata.PackageNotFoundError:
        return "unknown"


if __name__ == "__main__":
    raise SystemExit(main())
