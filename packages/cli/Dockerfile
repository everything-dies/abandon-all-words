# syntax=docker/dockerfile:1

FROM node:24.2.0-bookworm-slim AS build

WORKDIR /workspace

RUN corepack enable && corepack prepare pnpm@10.12.1 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.base.json tsconfig.json ./
COPY packages ./packages

RUN pnpm install --frozen-lockfile
RUN pnpm --filter @aaw/cli... build

FROM node:24.2.0-bookworm-slim

ENV PATH="/opt/aaw-python/bin:${PATH}" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates python3 python3-pip python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/aaw-python \
    && python -m pip install --no-cache-dir --upgrade pip==25.1.1 setuptools==80.9.0 wheel==0.45.1 \
    && python -m pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu torch==2.7.1 \
    && python -m pip install --no-cache-dir \
      benepar==0.2.0 \
      nltk==3.9.2 \
      protobuf==5.29.5 \
      sentencepiece==0.2.0 \
      spacy==3.8.7 \
      tokenizers==0.19.1 \
      torch-struct==0.5 \
      transformers==4.44.2 \
      https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl \
    && python -c "import benepar, spacy; spacy.load('en_core_web_sm'); print(benepar.__name__)"

COPY --from=build /workspace/package.json /workspace/pnpm-lock.yaml /workspace/pnpm-workspace.yaml ./
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/packages ./packages

RUN chmod +x /app/packages/cli/dist/src/index.js \
    && ln -s /app/packages/cli/dist/src/index.js /usr/local/bin/prose-ast

ENTRYPOINT ["prose-ast"]
