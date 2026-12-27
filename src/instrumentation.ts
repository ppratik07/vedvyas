import type { Instrumentation } from "next";

// One structured line per server error, so log drains and alerts can match on it
export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  console.error(JSON.stringify({
    event: "request_error",
    message: (error as Error).message.split("\n")[0],
    method: request.method,
    route: context.routePath,
  }));
};
