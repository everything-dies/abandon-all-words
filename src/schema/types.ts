export type DataValue = null | boolean | number | string | DataValue[] | DataRecord;

export type DataRecord = {
  [key: string]: DataValue;
};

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
