export type ValidationIssue = {
  path: string;
  message: string;
};

export type ValidationResult<T> =
  | {
      success: true;
      output: T;
      issues: [];
    }
  | {
      success: false;
      issues: ValidationIssue[];
    };
