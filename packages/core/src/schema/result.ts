export type Result<Success, Failure> =
  | {
      ok: true;
      value: Success;
    }
  | {
      ok: false;
      error: Failure;
    };

export function ok<Success, Failure = never>(value: Success): Result<Success, Failure> {
  return {
    ok: true,
    value,
  };
}

export function err<Failure, Success = never>(error: Failure): Result<Success, Failure> {
  return {
    ok: false,
    error,
  };
}
