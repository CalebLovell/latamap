/**
 * Checks that the live site works. GitHub runs this after every deploy.
 *
 *   npx tsx scripts/check-live.ts
 */
const ORIGIN = "https://www.latamap.com";

type Check = {
	path: string;
	status?: number;
	includes?: string;
	type?: string;
};

const CHECKS: Check[] = [
	// The leader comes from the database
	{
		path: "/?date=1977-06-01&country=Argentina",
		includes: "Jorge Rafael Videla",
	},
	{ path: "/es", includes: "Mapa de la historia política de América Latina" },
	{ path: "/pt", includes: "Mapa da história política da América Latina" },
	{ path: "/nope", status: 404, includes: "Page not found" },
	{ path: "/og-image.png", type: "image/png" },
	{ path: "/manifest.json", includes: "Latamap" },
	{ path: "/robots.txt", includes: `${ORIGIN}/sitemap.xml` },
	{ path: "/sitemap.xml", includes: `${ORIGIN}/es` },
	{ path: "/llms.txt", includes: "# Latamap" },
	{ path: "/.well-known/security.txt", includes: "Expires: 20" },
];

const problems: string[] = [];
const report = (name: string, problem: string | false) => {
	console.log(
		`${problem ? "FAILED" : "ok"}  ${name}${problem ? `: ${problem}` : ""}`,
	);
	if (problem) problems.push(name);
};

for (const { path, status = 200, includes, type } of CHECKS) {
	const response = await fetch(ORIGIN + path);
	const body = await response.text();
	report(
		path,
		(response.status !== status && `answered ${response.status}`) ||
			(includes !== undefined &&
				!body.includes(includes) &&
				`doesn't include "${includes}"`) ||
			(type !== undefined &&
				response.headers.get("content-type") !== type &&
				"has the wrong type"),
	);
}

const { headers } = await fetch(ORIGIN);
for (const name of [
	"content-security-policy",
	"x-content-type-options",
	"referrer-policy",
	"strict-transport-security",
]) {
	report(`header ${name}`, !headers.has(name) && "missing");
}

for (const address of ["https://latamap.com/", "http://www.latamap.com/"]) {
	report(
		`${address} forwards`,
		new URL((await fetch(address)).url).origin !== ORIGIN &&
			"doesn't lead to the site",
	);
}

if (problems.length > 0) process.exit(1);

export {};
