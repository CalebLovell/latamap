import {
	sentryGlobalFunctionMiddleware,
	sentryGlobalRequestMiddleware,
} from "@sentry/tanstackstart-react";
import { createCsrfMiddleware, createStart } from "@tanstack/react-start";

// TanStack adds this by itself only when there is no start.ts
const csrfMiddleware = createCsrfMiddleware({
	filter: (ctx) => ctx.handlerType === "serverFn",
});

export const startInstance = createStart(() => ({
	requestMiddleware: [sentryGlobalRequestMiddleware, csrfMiddleware],
	functionMiddleware: [sentryGlobalFunctionMiddleware],
}));
