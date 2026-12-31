# Technology stack

| Layer | Choice |
| --- | --- |
| Language | TypeScript 5.9 (strict), Zod 4 for runtime validation |
| Package manager / runtime | Bun 1.4 (hoisted linker), Turborepo |
| Shared state | zustand 5 (vanilla store + React bindings in `@atomic/core/react`) |
| Web | React 19.2, Vite 7, TanStack Router (file routes, hash/memory history), Tailwind CSS v4, Radix primitives, cmdk, sonner, motion, lucide-react, canvas-confetti |
| Desktop | Tauri 2 wrapping the web build |
| Mobile | Expo SDK 57 (React Native 0.86, new architecture), Expo Router, Reanimated 4, Gesture Handler, react-native-svg, expo-notifications, expo-sqlite, expo-secure-store, lucide-react-native |
| Fonts | Geist (UI) and Instrument Serif (display) via Fontsource / @expo-google-fonts |
| Server | Hono, tRPC 11 (plain HTTP), Better Auth (email, Google, bearer), Drizzle ORM on libSQL / Turso, Stripe, Resend (email), S3-compatible or disk photo storage, any OpenAI-compatible model |
| Docs | Astro Starlight |
| Quality | Biome, `bun test`, GitHub Actions; Playwright in `apps/e2e` for end-to-end tests and screenshots |

## Patched dependencies

`bun install` applies the files in `patches/`, listed in `patchedDependencies` of the root `package.json`. `bun test scripts` fails when a patch no longer matches the installed version.

| Package | Why | Remove it when |
| --- | --- | --- |
| `react-native-reanimated` 4.5.1 | A layout animation that ends before its last frame is drawn leaves the view where it was, so cards overlap. It always happens with system animations off. The patch is the fix of [reanimated#10171](https://github.com/software-mansion/react-native-reanimated/pull/10171), without its part for the experimental proxy, which the app does not use | Reanimated is 4.6.0 or later. It needs `react-native-worklets` 0.12, and the `expo-modules-core` of SDK 57 accepts 0.10 at most |
