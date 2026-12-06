export interface MemoizedCall<TArgs extends readonly unknown[], TResult> {
  args: TArgs;
  result: TResult;
}
