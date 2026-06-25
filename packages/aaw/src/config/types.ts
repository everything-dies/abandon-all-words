export type RawConfig = {
  readonly binding?: string;
  readonly glossary: string | readonly string[];
  readonly specs: string | readonly string[];
  readonly visitors: string | readonly string[];
};

export type ProjectConfig = {
  readonly binding?: string | undefined;
  readonly path: string;
  readonly root: string;
  readonly glossary: readonly string[];
  readonly specs: readonly string[];
  readonly visitors: readonly string[];
};
