# React Native + Expo — AI Coding Rules

Production-quality AI coding rules for **React Native 0.76+** with **Expo SDK 52+**, **Expo Router v4**, and **React 19**.

Give your AI coding agent deep knowledge of modern React Native best practices. Every rule is specific, actionable, and backed by DO/DON'T code examples.

## What's Included

### Cursor Rules (`.cursor/rules/*.mdc`)

| File | What it covers |
|------|---------------|
| `architecture.mdc` | Expo Router file-based routing, layout patterns, route groups, auth guards, deep linking, typed navigation |
| `components.mdc` | Pressable, Platform.select, SafeAreaView, FlashList, Gesture Handler v2, expo-image, keyboard handling, accessibility |
| `styling.mdc` | StyleSheet.create patterns, design tokens, theme system (light/dark), NativeWind v4, responsive design, Reanimated v3 animations |
| `data.mdc` | TanStack Query v5, query key factories, mutations with optimistic updates, infinite queries, Zustand stores, MMKV, React Hook Form + Zod |
| `testing.mdc` | Jest + React Native Testing Library, component tests, hook tests, navigation mocks, async testing, test data factories |
| `errors.mdc` | Error boundaries (root/tab/widget), typed ApiError, offline banner, crash reporting (Sentry), four-states pattern, toast notifications |
| `security.mdc` | expo-secure-store, token refresh with deduplication, biometric auth, input validation, deep link security, certificate pinning |
| `performance.mdc` | Hermes/New Architecture, startup optimization, FlashList tuning, image sizing, memoization guidelines, bundle size, memory management |

### Agent-Format Rules

| File | Format |
|------|--------|
| `CLAUDE.md` | Combined rules for Claude Code / `CLAUDE.md` convention |
| `AGENTS.md` | Combined rules for Codex, Copilot Workspace, Devin, and other agents |

## Stack Requirements

These rules are written for this specific stack. If your project differs, adapt accordingly.

| Dependency | Version |
|-----------|---------|
| Expo SDK | 52+ |
| React Native | 0.76+ (New Architecture enabled) |
| React | 19 |
| Expo Router | v4 |
| TanStack Query | v5 |
| Zustand | v4/v5 |
| react-native-reanimated | v3 |
| react-native-gesture-handler | v2 (Gesture API) |
| @shopify/flash-list | v1.7+ |
| expo-image | v2+ |
| react-native-mmkv | v3+ |
| expo-secure-store | v14+ |

## Installation

### Cursor

Copy the `.cursor/rules/` directory into your project root:

```bash
cp -r .cursor/ /path/to/your/project/.cursor/
```

Cursor will automatically detect and apply the `.mdc` rules based on file globs.

### Claude Code

Copy `CLAUDE.md` to your project root:

```bash
cp CLAUDE.md /path/to/your/project/CLAUDE.md
```

### Codex / Other Agents

Copy `AGENTS.md` to your project root:

```bash
cp AGENTS.md /path/to/your/project/AGENTS.md
```

### Cherry-Picking

Each `.mdc` file is self-contained. Copy only the rules relevant to your workflow:

```bash
# Just data fetching and state management rules
cp .cursor/rules/data.mdc /path/to/your/project/.cursor/rules/

# Just testing rules
cp .cursor/rules/testing.mdc /path/to/your/project/.cursor/rules/
```

## Design Principles

1. **Opinionated.** These rules pick winners. FlashList over FlatList. Reanimated over Animated. MMKV over AsyncStorage. No "it depends" hedging.

2. **Expo SDK 52+ specific.** Not generic React Native advice. References Expo Router v4, Expo Image, expo-secure-store, and other Expo-specific APIs.

3. **DO/DON'T format.** Every rule shows the right way AND the wrong way with real code. AI agents learn from contrast.

4. **Cross-referenced.** Rules link to related rules in other files. The AI gets full context across concerns.

5. **Production-grade.** Error handling, security, performance, and testing are first-class — not afterthoughts.

## License

MIT
