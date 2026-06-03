/**
 * Products screen — FlashList for performance, debounced search,
 * pull-to-refresh, and proper loading/empty/error states (ux.mdc).
 */

import { useCallback, useMemo, useState } from "react";
import {
  View,
  TextInput,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Search } from "lucide-react-native";

import { useProducts } from "./use-products";
import { useDebounce } from "@/hooks/use-debounce";
import { ProductCard } from "./product-card";
import { ProductsEmpty, ProductsError } from "./products-empty";
import type { Product } from "./products-types";

const ESTIMATED_ITEM_SIZE = 112; // Card height hint for FlashList (performance.mdc)

export default function ProductsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const [searchInput, setSearchInput] = useState("");
  // Debounce search to avoid firing a request on every keystroke (performance.mdc)
  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useProducts(debouncedSearch);

  // Flatten pages into a single array for FlashList
  const products = useMemo(
    () => data?.pages.flatMap((page) => page.items) ?? [],
    [data],
  );

  // Stable callback ref — avoids re-renders of memoized ProductCard (performance.mdc)
  const handleProductPress = useCallback(
    (id: string) => {
      router.push(`/products/${id}`);
    },
    [router],
  );

  const handleEndReached = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const renderItem = useCallback(
    ({ item }: { item: Product }) => (
      <ProductCard product={item} onPress={handleProductPress} />
    ),
    [handleProductPress],
  );

  // Error state — show retry UI instead of a blank screen (ux.mdc)
  if (isError && products.length === 0) {
    return <ProductsError onRetry={refetch} />;
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Search bar */}
      <View style={styles.searchContainer}>
        <Search size={18} color="#9ca3af" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products…"
          placeholderTextColor="#9ca3af"
          value={searchInput}
          onChangeText={setSearchInput}
          returnKeyType="search"
          autoCorrect={false}
          clearButtonMode="while-editing"
          accessibilityLabel="Search products"
        />
      </View>

      {/* Product list */}
      <FlashList
        data={products}
        renderItem={renderItem}
        estimatedItemSize={ESTIMATED_ITEM_SIZE}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        // Pull-to-refresh
        refreshing={isLoading && products.length > 0}
        onRefresh={refetch}
        // Infinite scroll
        onEndReached={handleEndReached}
        onEndReachedThreshold={0.5}
        // Loading and empty states
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator style={styles.loader} size="large" />
          ) : (
            <ProductsEmpty search={debouncedSearch} />
          )
        }
        ListFooterComponent={
          isFetchingNextPage ? (
            <ActivityIndicator style={styles.footerLoader} />
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f9fafb",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginVertical: 12,
    paddingHorizontal: 12,
    height: 44,
    backgroundColor: "#ffffff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#111827",
    padding: 0, // Reset default padding on Android
  },
  listContent: {
    paddingBottom: 16,
  },
  loader: {
    marginTop: 64,
  },
  footerLoader: {
    paddingVertical: 16,
  },
});
