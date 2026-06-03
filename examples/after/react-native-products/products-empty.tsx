/**
 * Empty and error state components — always handle these explicitly
 * so users never see a blank screen (ux.mdc).
 */

import { View, Text, StyleSheet } from "react-native";
import { PackageSearch, WifiOff } from "lucide-react-native";

interface EmptyStateProps {
  search: string;
}

export function ProductsEmpty({ search }: EmptyStateProps) {
  const hasSearch = search.trim().length > 0;

  return (
    <View style={styles.container}>
      <PackageSearch size={48} color="#9ca3af" />
      <Text style={styles.title}>
        {hasSearch ? "No results found" : "No products yet"}
      </Text>
      <Text style={styles.subtitle}>
        {hasSearch
          ? `We couldn't find anything matching "${search}". Try a different search.`
          : "Products will appear here once they're added."}
      </Text>
    </View>
  );
}

interface ErrorStateProps {
  onRetry: () => void;
}

export function ProductsError({ onRetry }: ErrorStateProps) {
  return (
    <View style={styles.container}>
      <WifiOff size={48} color="#9ca3af" />
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.subtitle}>
        We couldn't load products. Check your connection and try again.
      </Text>
      <Text onPress={onRetry} style={styles.retryButton}>
        Tap to retry
      </Text>
    </View>
  );
}

// StyleSheet.create — avoids re-creating style objects on every render (performance.mdc)
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    paddingVertical: 64,
    gap: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 20,
  },
  retryButton: {
    marginTop: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#2563eb",
  },
});
