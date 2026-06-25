export type RawConfig = {
  binding?: string;
  glossary: string | string[];
  specs: string | string[];
  visitors: string | string[];
};

export type ProjectConfig = {
  binding?: string | undefined;
  path: string;
  root: string;
  glossary: string[];
  specs: string[];
  visitors: string[];
};
