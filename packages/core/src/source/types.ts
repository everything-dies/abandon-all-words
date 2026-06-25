export type SourceAnchor = {
  path: string;
  start: {
    line: number;
    column: number;
    offset?: number;
  };
  end: {
    line: number;
    column: number;
    offset?: number;
  };
};

export type SourceDocument = {
  path: string;
  content: string;
};

export type SourceReference = {
  anchor: SourceAnchor;
  text: string;
};
