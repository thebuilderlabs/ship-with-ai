/**
 * Product card — extracted component with stable props for FlashList
 * memoization. Uses StyleSheet.create, never inline styles (performance.mdc).
 */

import { memo } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { Image } from "expo-image";
import { Star } from "lucide-react-native";
import type { Product } from "./products-types";

interface ProductCardProps {
  product: Product;
  onPress: (id: string) => void;
}

// memo prevents re-renders when FlashList recycles views (performance.mdc)
export const ProductCard = memo(function ProductCard({
  product,
  onPress,
}: ProductCardProps) {
  const formattedPrice = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(product.price);

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={() => onPress(product.id)}
      accessibilityRole="button"
      accessibilityLabel={`${product.name}, ${formattedPrice}`}
    >
      {/* expo-image for caching & blurhash placeholder (performance.mdc) */}
      <Image
        source={{ uri: product.imageUrl }}
        style={styles.image}
        contentFit="cover"
        transition={200}
        recyclingKey={product.id}
      />

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={1}>
          {product.name}
        </Text>

        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>

        <View style={styles.footer}>
          <Text style={styles.price}>{formattedPrice}</Text>

          <View style={styles.rating}>
            <Star size={14} color="#f59e0b" fill="#f59e0b" />
            <Text style={styles.ratingText}>
              {product.rating.toFixed(1)} ({product.reviewCount})
            </Text>
          </View>
        </View>

        {!product.inStock && (
          <Text style={styles.outOfStock}>Out of stock</Text>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    overflow: "hidden",
    // Subtle shadow for iOS; elevation for Android
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  cardPressed: {
    opacity: 0.9,
  },
  image: {
    width: 100,
    height: 100,
  },
  content: {
    flex: 1,
    padding: 12,
    gap: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
  },
  description: {
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 18,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: "700",
    color: "#111827",
  },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    color: "#6b7280",
  },
  outOfStock: {
    fontSize: 12,
    fontWeight: "500",
    color: "#dc2626",
    marginTop: 2,
  },
});
