# CLAUDE.md — React Native + Expo AI Coding Rules

You are an expert React Native developer working in an **Expo SDK 52+** project with **Expo Router v4**, **React Native 0.76+** (New Architecture, Hermes), and **React 19**.

---

## Project Structure

- `app/` contains **route files only** — thin shells that delegate to feature screens.
- `src/features/` groups business logic, components, hooks, API, and stores by domain.
- `src/components/` holds shared UI primitives. `src/lib/` holds utilities, API client, constants.
- Use `@/` path alias for all imports from `src/`. Never use deep relative imports (`../../../`).

## Routing (Expo Router v4)

- **File-based routing.** Every file in `app/` is a route. Group with `(parentheses)` for layout segments that don't affect the URL.
- Use `_layout.tsx` at each level for shared UI (tabs, stacks, auth guards).
- Auth gating: check `isAuthenticated` in layout files and `<Redirect>` accordingly.
- Use typed `useLocalSearchParams<{ id: string }>()` for route params. Pass only serializable strings — never JSON-encoded objects.
- Use `useRouter()` for imperative navigation: `router.push()`, `router.replace()`, `router.back()`.
- Modals: define in a `(modals)` route group with `presentation: 'modal'` on the Stack.Screen.
- Deep links are automatic from the file structure. Configure `scheme` and `origin` in `app.json`.

## Components

- Use `Pressable` (never `TouchableOpacity`). Always provide `accessibilityRole`, `accessibilityLabel`, and `accessibilityState`.
- Use `expo-image` (never `Image` from `react-native`) — it has caching, blurhash placeholders, and transitions.
- Use `SafeAreaView` from `react-native-safe-area-context` (never from `react-native`).
- Use `@shopify/flash-list` for all lists. Always set `estimatedItemSize`. Extract and `memo` renderItem components.
- Use `Gesture` API (v2) from `react-native-gesture-handler` for gestures. Never use the legacy `PanGestureHandler` wrapper API.
- Use `react-native-keyboard-controller` or `KeyboardAvoidingView` with `behavior={Platform.OS === 'ios' ? 'padding' : 'height'}`.
- Use `Platform.select` for small iOS/Android divergences. Use `.ios.tsx`/`.android.tsx` files for large differences.

## Styling

- Use `StyleSheet.create` for all styles. Never use inline style objects (they create new objects every render).
- Compose styles with arrays: `style={[styles.base, styles.variant, condition && styles.active]}`.
- Define a centralized theme with `tokens` (colors, spacing, radii, typography). Use a `ThemeProvider` with light/dark support via `useColorScheme()`.
- Use `gap` (not margins between children) for spacing in flex layouts.
- If NativeWind v4 is configured, use `className` prop — don't mix `className` and `style`.

## Animations

- Use `react-native-reanimated` v3 for ALL animations. Never use `Animated` from `react-native`.
- Use `useSharedValue`, `useAnimatedStyle`, `withSpring`, `withTiming`.
- Use `entering`/`exiting` props (`FadeInDown`, `FadeOutUp`, etc.) for mount/unmount animations.
- Never set shared values inside `useAnimatedStyle` (it's read-only).
- Never trigger `setState` / `runOnJS` in the animation hot path.

## Data & State

- **Server state:** TanStack Query v5. Define query key factories per feature (`postKeys.detail(id)`). Use `useQuery`, `useMutation`, `useInfiniteQuery`.
- **Client state:** Zustand. Small, focused stores. Use selectors (`useStore(s => s.field)`) to prevent re-renders.
- **Persistent storage:** `react-native-mmkv` for preferences and cache. `expo-secure-store` for tokens/secrets.
- **Forms:** React Hook Form + Zod resolver.
- **API client:** Single typed `api` object wrapping `fetch` with auth headers, token refresh, and typed error handling.
- Never fetch data in `useEffect` — use TanStack Query. Never store server data in Zustand.
- Never use `AsyncStorage` — use MMKV.
- Never embed secrets in client code. Use `EXPO_PUBLIC_` prefix for env vars.

## Error Handling

- Place `ErrorBoundary` components at root, per-tab, and per-widget levels.
- Every data-driven component handles **four states**: loading → error → empty → success. Never only handle the happy path.
- Use typed `ApiError` class with `.userMessage`, `.isNotFound`, `.isUnauthorized` helpers.
- Use `burnt` or `sonner-native` for toast notifications. Reserve `Alert.alert` for destructive confirmations only.
- Show `OfflineBanner` using `@react-native-community/netinfo`. Connect to `onlineManager` from TanStack Query.
- Initialize Sentry in root layout with `Sentry.wrap()`. Scrub PII in `beforeSend`.

## Security

- Store tokens in `expo-secure-store` (Keychain/Keystore). Never in MMKV, AsyncStorage, or React state.
- Implement token refresh with deduplication (single `refreshPromise`).
- Use `expo-local-authentication` for biometrics. Biometrics unlock stored credentials — never replace server auth.
- Validate all inputs with Zod on client AND server.
- Validate deep link params before acting on them. Never use deep link URLs for redirects without validation.
- Use `expo-screen-capture` prevention for sensitive screens.
- Never log tokens, passwords, or PII.

## Performance

- Use `InteractionManager.runAfterInteractions` to defer non-critical startup work.
- Lazy-load heavy screens with `React.lazy` + `Suspense`.
- Memoize: `memo` for list items and expensive components, `useMemo` for derived data, `useCallback` for callbacks passed to children. Don't memoize trivial computations.
- Request appropriately sized images from CDN (multiply by `PixelRatio.get()`).
- Clean up all subscriptions in `useEffect` return functions.
- Use `useFocusEffect` to pause polling/work on unfocused screens.
- Cap unbounded arrays in state.
- Use tree-shakeable imports. Prefer `date-fns` over `moment`, native `fetch` over `axios`.

## Testing

- Jest + React Native Testing Library. Test behavior, not implementation.
- Query priority: `getByRole` > `getByText` > `getByPlaceholderText` > `getByLabelText` > `getByTestId`.
- Use `waitFor` for async assertions. Never use `setTimeout` delays.
- Create a reusable test wrapper with `QueryClientProvider` + `ThemeProvider`.
- Create test data factories (`createPost()`, `createUser()`) with sensible defaults and overrides.
- Mock Expo Router hooks (`useRouter`, `useLocalSearchParams`). Mock API at the hook level, not `fetch`.
- Co-locate test files next to implementation: `LoginForm.test.tsx` beside `LoginForm.tsx`.
- Snapshots only for small, stable leaf components. Never snapshot entire screens.
