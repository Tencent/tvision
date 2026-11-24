export function safelyCall(param: {
  callback: () => void;
  finallyCallback?: () => void;
  errorCallback?: (err: any) => void;
}) {
  const { callback, finallyCallback, errorCallback } = param;
  try {
    callback?.();
  } catch (err) {
    errorCallback?.(err);
    console.error(err);
  } finally {
    finallyCallback?.();
  }
}
