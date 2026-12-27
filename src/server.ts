import { wrapFetchWithSentry } from "@sentry/tanstackstart-react";
import handler, {
	createServerEntry,
	type ServerEntry,
} from "@tanstack/react-start/server-entry";

// The wrapper sends pending error reports before Vercel freezes the function
const entry: ServerEntry = wrapFetchWithSentry({
	fetch: (request, opts) => handler.fetch(request, opts),
});

export default createServerEntry(entry);
