import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  RefreshControl,
  Alert,
} from "react-native";

const API_URL = "https://api.myapp.com";

export default function ProductsScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [favorites, setFavorites] = useState([]);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  useEffect(() => {
    let result = products;

    if (searchQuery) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedCategory !== "all") {
      result = result.filter((p) => p.category === selectedCategory);
    }

    if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "price_low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "rating") {
      result.sort((a, b) => b.rating - a.rating);
    }

    setFilteredProducts(result);
  }, [searchQuery, products, selectedCategory, sortBy]);

  const fetchProducts = async () => {
    const response = await fetch(`${API_URL}/products`);
    const data = await response.json();
    setProducts(data.products);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const response = await fetch(`${API_URL}/categories`);
    const data = await response.json();
    setCategories(data.categories);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProducts();
    setRefreshing(false);
  };

  const toggleFavorite = (productId) => {
    if (favorites.includes(productId)) {
      setFavorites(favorites.filter((id) => id !== productId));
    } else {
      setFavorites([...favorites, productId]);
    }
  };

  const addToCart = async (product) => {
    const response = await fetch(`${API_URL}/cart`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: product.id, quantity: 1 }),
    });
    const data = await response.json();
    Alert.alert("Added to Cart", `${product.name} added to your cart`);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#f5f5f5" }}>
      {/* Search Bar */}
      <View
        style={{
          padding: Platform.OS === "ios" ? 16 : 12,
          paddingTop: Platform.OS === "ios" ? 60 : 40,
          backgroundColor: "white",
          borderBottomWidth: 1,
          borderBottomColor: "#e0e0e0",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#f0f0f0",
            borderRadius: Platform.OS === "ios" ? 10 : 8,
            paddingHorizontal: 12,
          }}
        >
          <Text style={{ fontSize: 16, marginRight: 8 }}>🔍</Text>
          <TextInput
            style={{
              flex: 1,
              height: Platform.OS === "ios" ? 40 : 44,
              fontSize: 16,
            }}
            placeholder="Search products..."
            value={searchQuery}
            onChangeText={(text) => setSearchQuery(text)}
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Text style={{ fontSize: 16, color: "#999" }}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <View
        style={{
          backgroundColor: "white",
          paddingVertical: 8,
          borderBottomWidth: 1,
          borderBottomColor: "#e0e0e0",
        }}
      >
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 12 }}
          data={[{ id: "all", name: "All" }, ...categories]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setSelectedCategory(item.id)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 6,
                borderRadius: 20,
                marginRight: 8,
                backgroundColor:
                  selectedCategory === item.id ? "#007AFF" : "#f0f0f0",
              }}
            >
              <Text
                style={{
                  color: selectedCategory === item.id ? "white" : "#333",
                  fontSize: Platform.OS === "ios" ? 14 : 13,
                  fontWeight: selectedCategory === item.id ? "600" : "400",
                }}
              >
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Sort Bar */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 10,
        }}
      >
        <Text style={{ color: "#666", fontSize: 13 }}>
          {filteredProducts.length} products
        </Text>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {["name", "price_low", "price_high", "rating"].map((sort) => (
            <TouchableOpacity
              key={sort}
              onPress={() => setSortBy(sort)}
              style={{
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: 6,
                backgroundColor: sortBy === sort ? "#007AFF" : "transparent",
              }}
            >
              <Text
                style={{
                  fontSize: 12,
                  color: sortBy === sort ? "white" : "#666",
                }}
              >
                {sort === "name"
                  ? "Name"
                  : sort === "price_low"
                  ? "Price ↑"
                  : sort === "price_high"
                  ? "Price ↓"
                  : "Rating"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Product List */}
      <FlatList
        data={filteredProducts}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={{ padding: 12 }}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => navigation.navigate("ProductDetail", { id: item.id })}
            style={{
              backgroundColor: "white",
              borderRadius: Platform.OS === "ios" ? 12 : 8,
              marginBottom: 12,
              overflow: "hidden",
              ...Platform.select({
                ios: {
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                },
                android: {
                  elevation: 3,
                },
              }),
            }}
          >
            <Image
              source={{ uri: item.image }}
              style={{ width: "100%", height: 200 }}
              resizeMode="cover"
            />
            <View style={{ padding: 12 }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                }}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      fontSize: Platform.OS === "ios" ? 16 : 15,
                      fontWeight: "600",
                      marginBottom: 4,
                    }}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <Text
                    style={{ color: "#666", fontSize: 13, marginBottom: 8 }}
                    numberOfLines={2}
                  >
                    {item.description}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => toggleFavorite(item.id)}
                  style={{ padding: 4 }}
                >
                  <Text style={{ fontSize: 22 }}>
                    {favorites.includes(item.id) ? "❤️" : "🤍"}
                  </Text>
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Text style={{ color: "#f59e0b", fontSize: 14 }}>
                  {"★".repeat(Math.floor(item.rating))}
                  {"☆".repeat(5 - Math.floor(item.rating))}
                </Text>
                <Text style={{ color: "#999", fontSize: 12, marginLeft: 4 }}>
                  ({item.reviewCount})
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <View>
                  <Text style={{ fontSize: 20, fontWeight: "700", color: "#111" }}>
                    ${item.price.toFixed(2)}
                  </Text>
                  {item.originalPrice && (
                    <Text
                      style={{
                        fontSize: 13,
                        color: "#999",
                        textDecorationLine: "line-through",
                      }}
                    >
                      ${item.originalPrice.toFixed(2)}
                    </Text>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => addToCart(item)}
                  style={{
                    backgroundColor: "#007AFF",
                    paddingHorizontal: 20,
                    paddingVertical: 10,
                    borderRadius: Platform.OS === "ios" ? 8 : 6,
                  }}
                >
                  <Text style={{ color: "white", fontWeight: "600", fontSize: 14 }}>
                    Add to Cart
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
