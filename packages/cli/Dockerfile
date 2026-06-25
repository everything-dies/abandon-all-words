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
    AAW_STANZA_MODEL_DIR="/opt/aaw-stanza-resources" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY packages/cli/tools/linguistics/requirements.txt /tmp/aaw-linguistics-requirements.txt

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates python3 python3-pip python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/aaw-python \
    && python -m pip install --no-cache-dir --upgrade pip==25.1.1 setuptools==80.9.0 wheel==0.45.1 \
    && python -m pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu torch==2.7.1 \
    && python -m pip install --no-cache-dir -r /tmp/aaw-linguistics-requirements.txt \
    && python -c "import benepar, spacy, stanza; benepar.download('benepar_en3'); stanza.download('en', model_dir='/opt/aaw-stanza-resources', package='ewt', processors='tokenize,mwt,pos,lemma,depparse', verbose=True); stanza.download('en', model_dir='/opt/aaw-stanza-resources', package=None, processors={'ner':'ontonotes-ww-multi_nocharlm'}, verbose=True); spacy.blank('en').add_pipe('benepar', config={'model': 'benepar_en3'}); spacy.load('en_core_web_sm'); print(stanza.__name__)"

COPY --from=build /workspace/package.json /workspace/pnpm-lock.yaml /workspace/pnpm-workspace.yaml ./
COPY --from=build /workspace/node_modules ./node_modules
COPY --from=build /workspace/packages ./packages

RUN chmod +x /app/packages/cli/dist/src/index.js \
    && ln -s /app/packages/cli/dist/src/index.js /usr/local/bin/prose-ast

ENTRYPOINT ["prose-ast"]
