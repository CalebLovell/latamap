import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";
import type { Contract } from "./generated/prisma/contract.d";
import contractJson from "./generated/prisma/contract.json" with {
	type: "json",
};

const createClient = () =>
	postgres({
		contract: contractFromJson<Contract>(contractJson),
		url: process.env.DATABASE_URL,
	});

declare global {
	var __db: ReturnType<typeof createClient> | undefined;
}

export const db = globalThis.__db ?? createClient();

if (process.env.NODE_ENV !== "production") {
	globalThis.__db = db;
}
