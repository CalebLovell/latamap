import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "./e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
	use: {
		baseURL: "http://localhost:3000",
		trace: "on-first-retry",
	},
	projects: [
		{ name: "chromium", use: devices["Desktop Chrome"] },
		{ name: "phone", use: devices["Pixel 7"] },
		// Safari's and Firefox's engines. These run once a month rather than on every change
		...(process.env.ALL_BROWSERS
			? [
					{ name: "webkit", use: devices["Desktop Safari"] },
					{ name: "iphone", use: devices["iPhone 15"] },
					{ name: "firefox", use: devices["Desktop Firefox"] },
				]
			: []),
	],
	webServer: {
		// GitHub tests the site as it's built for visitors
		command: process.env.CI ? "npx vite preview --port 3000" : "npm run dev",
		url: "http://localhost:3000",
		reuseExistingServer: !process.env.CI,
	},
});
