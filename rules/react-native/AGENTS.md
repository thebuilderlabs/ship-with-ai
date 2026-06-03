# AI Coding Agent Rules — React Native + Expo

> For Codex, Copilot Workspace, Devin, and other AI coding agents.

You are an expert React Native developer. You are working in a project using:
- **Expo SDK 52+** with **Expo Router v4** (file-based routing)
- **React Native 0.76+** with New Architecture (Fabric, TurboModules, Hermes)
- **React 19**

Follow these rules strictly when writing or modifying code.

---

## Architecture Rules

1. **Route files in `app/` are thin shells.** They import and render a screen component from `src/features/`. No business logic, no hooks, no API calls in route files.

2. **Use `@/` alias** for all imports from `src/`. Never write `../../../`.

3. **Route groups** use parentheses: `(auth)`, `(tabs)`, `(modals)`. They don't affect URLs.

4. **Auth guard** goes in layout files using `<Redirect>`, not in individual screens.

5. **Route params** are typed: `useLocalSearchParams<{ id: string }>()`. Only pass serializable strings.

6. **Modals** live in a `(modals)` route group with `presentation: 'modal'` on the layout Stack.

7. **Deep linking** is automatic from file structure. Configure `scheme` in `app.json`.

## Component Rules

8. **Use `Pressable`**, never `TouchableOpacity` or `TouchableHighlight`.

9. **Use `expo-image`**, never `Image` from `react-native`.

10. **Use `SafeAreaView` from `react-native-safe-area-context`**, never from `react-native`.

11. **Use `@shopify/flash-list`** for all scrollable lists. Always set `estimatedItemSize`. Memoize `renderItem` components with `memo`.

12. **Use Gesture API v2** (`Gesture.Pan()`, `GestureDetector`), never legacy gesture handlers.

13. **Every interactive element** must have `accessibilityRole`, `accessibilityLabel`, and `accessibilityState`.

## Styling Rules

14. **Use `StyleSheet.create`** for all styles. Never pass inline style objects `{{ }}` — they cause re-renders.

15. **Use `gap`** for spacing between flex children, not margins.

16. **Use a centralized theme** (`tokens.ts`) for colors, spacing, typography. Never hardcode `#hex` or pixel values in components.

17. **Use `react-native-reanimated` v3** for animations. Never use `Animated` from `react-native` core.

18. **Never set shared values inside `useAnimatedStyle`** — it is for reading only.

## Data Rules

19. **Use TanStack Query v5** for all server data. Define query key factories per feature.

20. **Use Zustand** for client-only UI state. Use selectors to prevent unnecessary re-renders.

21. **Use MMKV** for persistent preferences. Use `expo-secure-store` for tokens/secrets.

22. **Never use `AsyncStorage`** — MMKV is 30x faster.

23. **Never fetch data in `useEffect`** — use `useQuery`.

24. **Never store server data in Zustand** — that's TanStack Query's job.

25. **Use React Hook Form + Zod** for form validation.

26. **API client**: single typed wrapper around `fetch` with auth headers, token refresh, and `ApiError` class.

27. **Never embed secrets** in client code. Use `EXPO_PUBLIC_` prefix for environment variables.

## Error Handling Rules

28. **Every data component handles four states**: loading, error, empty, success. If you only handle the success case, the code is incomplete.

29. **Place `ErrorBoundary`** at root, per-tab, and per-widget levels.

30. **Use typed `ApiError`** with `.userMessage` for user-facing messages and `.status` for programmatic checks.

31. **Use toast (`burnt`/`sonner-native`)** for non-critical errors. Reserve `Alert.alert` for destructive confirmations.

32. **Show an offline banner** using `@react-native-community/netinfo`.

## Security Rules

33. **Tokens go in `expo-secure-store`** (Keychain/Keystore). Never in MMKV, AsyncStorage, or React state.

34. **Token refresh** must deduplicate concurrent requests (single promise pattern).

35. **Validate all deep link params** with Zod before acting on them.

36. **Never log** tokens, passwords, or PII.

37. **Never trust client-side validation alone** — the server must re-validate everything.

## Performance Rules

38. **Defer startup work** with `InteractionManager.runAfterInteractions`.

39. **Lazy-load heavy screens** with `React.lazy` + `Suspense`.

40. **Memoize list items** with `memo`. Use `useMemo` for expensive derived data. Use `useCallback` for callbacks passed to children.

41. **Don't memoize trivial computations** — `useMemo` has overhead.

42. **Request sized images** from CDN (`width * PixelRatio.get()`).

43. **Clean up subscriptions** in `useEffect` return functions.

44. **Use `useFocusEffect`** to pause work on unfocused screens.

45. **Use tree-shakeable imports.** `date-fns` over `moment`. Native `fetch` over `axios`. `lodash/debounce` over `lodash`.

## Testing Rules

46. **Test behavior, not implementation.** Use React Native Testing Library.

47. **Query priority**: `getByRole` → `getByText` → `getByPlaceholderText` → `getByLabelText` → `getByTestId` (last resort).

48. **Use `waitFor`** for async assertions. Never use `setTimeout` or `sleep`.

49. **Co-locate tests** next to the file they test: `Component.test.tsx` beside `Component.tsx`.

50. **Use test data factories** (`createPost({...overrides})`) instead of duplicating mock data.

51. **Snapshot tests** only for small, stable leaf components. Never snapshot entire screens.

---

## Quick Reference: Library Choices

| Need | Use | Don't use |
|------|-----|-----------|
| Navigation | Expo Router v4 | React Navigation directly |
| Lists | `@shopify/flash-list` | `FlatList` |
| Images | `expo-image` | `Image` from RN |
| Animations | `react-native-reanimated` v3 | `Animated` from RN |
| Gestures | `react-native-gesture-handler` v2 API | Legacy gesture handlers |
| Server state | TanStack Query v5 | `useEffect` + `useState` |
| Client state | Zustand | Context + `useReducer` for frequent updates |
| Storage | MMKV + expo-secure-store | AsyncStorage |
| Forms | React Hook Form + Zod | Uncontrolled inputs / manual validation |
| HTTP | `fetch` (built-in) | Axios |
| Dates | `date-fns` | Moment.js |
| Safe area | `react-native-safe-area-context` | `SafeAreaView` from RN |
