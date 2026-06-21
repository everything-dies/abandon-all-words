export type RawConfig = {
  glossary: string | string[];
  specs: string | string[];
  visitors: string | string[];
};

export type ProjectConfig = {
  path: string;
  root: string;
  glossary: string[];
  specs: string[];
  visitors: string[];
};
