import type { MemoizedCall } from './memoizeLast.types';

/**
 * Wraps a pure function so a call with the same arguments as the previous one (compared with
 * `Object.is`) returns the previous result. For selectors several components read: the first
 * caller computes, the others reuse it.
 */
export function memoizeLast<TArgs extends readonly unknown[], TResult>(
  compute: (...args: TArgs) => TResult,
): (...args: TArgs) => TResult {
  let lastCall: MemoizedCall<TArgs, TResult> | null = null;

  return (...args: TArgs) => {
    const previousArgs = lastCall?.args;

    if (
      lastCall !== null &&
      previousArgs?.length === args.length &&
      args.every((arg, index) => Object.is(arg, previousArgs[index]))
    ) {
      return lastCall.result;
    }

    const result = compute(...args);

    lastCall = { args, result };

    return result;
  };
}
