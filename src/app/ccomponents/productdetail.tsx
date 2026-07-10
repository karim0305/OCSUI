import { router } from "expo-router";
import { useState } from "react";

import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const theme = {
  ink: "#1C1B1A",
  bone: "#F2EDE4",
  rust: "#B5532A",
  gray: "#8A8680",
  white: "#FFFFFF",
  line: "rgba(28,27,26,0.12)",
  olive: "#5B5A4E",
};

export default function ProductDetailScreen() {
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("#3B4A63");

  const sizes = ["S", "M", "L", "XL"];
  const colors = ["#3B4A63", "#373733", "#8B6F4E"];

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product Image Area */}
        <View style={styles.hero}>
          <Text style={styles.heroPlaceholder}>🧥</Text>

          <View style={styles.topActions}>
            <TouchableOpacity
              style={styles.circleBtn}
              onPress={() => router.back()}
            >
              <Text>←</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.circleBtn}>
              <Text>♡</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.newTag}>
            <Text style={styles.newText}>NEW</Text>
          </View>

          <View style={styles.dots}>
            <View style={[styles.dot, styles.activeDot]} />
            <View style={styles.dot} />
            <View style={styles.dot} />
            <View style={styles.dot} />
          </View>
        </View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.brand}>Wolfgang</Text>

              <Text style={styles.productName}>Selvedge Raw Denim Jacket</Text>
            </View>

            <Text style={styles.price}>$112.00</Text>
          </View>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Text style={styles.star}>★★★★★</Text>
            <Text style={styles.reviewText}>4.8 (236 reviews)</Text>
          </View>

          <View style={styles.divider} />

          {/* Sizes */}
          <Text style={styles.sectionLabel}>SELECT SIZE</Text>

          <View style={styles.sizeRow}>
            {sizes.map((size) => {
              const active = selectedSize === size;

              return (
                <TouchableOpacity
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  style={[styles.sizeBtn, active && styles.activeSizeBtn]}
                >
                  <Text
                    style={[styles.sizeText, active && styles.activeSizeText]}
                  >
                    {size}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Colors */}
          <Text style={[styles.sectionLabel, { marginTop: 20 }]}>
            SELECT COLOR
          </Text>

          <View style={styles.colorRow}>
            {colors.map((color) => (
              <TouchableOpacity
                key={color}
                onPress={() => setSelectedColor(color)}
                style={[
                  styles.colorOuter,
                  selectedColor === color && {
                    borderColor: theme.rust,
                  },
                ]}
              >
                <View
                  style={[styles.colorCircle, { backgroundColor: color }]}
                />
              </TouchableOpacity>
            ))}
          </View>

          {/* Description */}
          <View style={{ marginTop: 22 }}>
            <Text style={styles.sectionLabel}>DESCRIPTION</Text>

            <Text style={styles.description}>
              Crafted from 13oz Japanese selvedge denim, this jacket is built to
              fade beautifully with wear. Reinforced stitching at stress points,
              antique brass hardware.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cartBtn}>
          <Text style={{ fontSize: 20 }}>👜</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.addToCart}>
          <Text style={styles.addToCartText}>ADD TO CART · $112.00</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bone,
  },

  hero: {
    height: 380,
    backgroundColor: "#3B4A63",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },

  heroPlaceholder: {
    fontSize: 70,
    opacity: 0.4,
  },

  topActions: {
    position: "absolute",
    top: 16,
    left: 18,
    right: 18,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  circleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.white,
    alignItems: "center",
    justifyContent: "center",
  },

  newTag: {
    position: "absolute",
    top: 16,
    right: 65,
    backgroundColor: theme.rust,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
  },

  newText: {
    color: theme.white,
    fontSize: 11,
    fontWeight: "700",
  },

  dots: {
    position: "absolute",
    bottom: 14,
    flexDirection: "row",
    gap: 6,
  },

  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255,255,255,0.5)",
  },

  activeDot: {
    width: 16,
    backgroundColor: theme.white,
  },

  content: {
    padding: 22,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  brand: {
    fontSize: 11,
    color: theme.rust,
    fontWeight: "700",
    textTransform: "uppercase",
  },

  productName: {
    fontSize: 21,
    fontWeight: "700",
    color: theme.ink,
    marginTop: 4,
  },

  price: {
    fontSize: 20,
    fontWeight: "700",
    color: theme.ink,
    marginLeft: 10,
  },

  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
  },

  star: {
    color: theme.rust,
    fontSize: 14,
  },

  reviewText: {
    marginLeft: 8,
    fontSize: 12.5,
    color: theme.gray,
  },

  divider: {
    height: 1,
    backgroundColor: theme.line,
    marginVertical: 18,
  },

  sectionLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.olive,
    letterSpacing: 0.5,
  },

  sizeRow: {
    flexDirection: "row",
    marginTop: 10,
  },

  sizeBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 1.5,
    borderColor: theme.line,
    backgroundColor: theme.white,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  activeSizeBtn: {
    backgroundColor: theme.ink,
    borderColor: theme.ink,
  },

  sizeText: {
    fontWeight: "700",
    color: theme.ink,
  },

  activeSizeText: {
    color: theme.white,
  },

  colorRow: {
    flexDirection: "row",
    marginTop: 10,
  },

  colorOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },

  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },

  description: {
    marginTop: 8,
    fontSize: 13,
    lineHeight: 21,
    color: theme.olive,
  },

  footer: {
    flexDirection: "row",
    gap: 12,
    padding: 22,
    borderTopWidth: 1,
    borderTopColor: theme.line,
    backgroundColor: theme.white,
  },

  cartBtn: {
    width: 54,
    height: 54,
    borderWidth: 1.5,
    borderColor: theme.ink,
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },

  addToCart: {
    flex: 1,
    backgroundColor: theme.rust,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },

  addToCartText: {
    color: theme.white,
    fontWeight: "700",
    fontSize: 13,
  },
});
