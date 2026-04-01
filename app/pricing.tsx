import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const PlanCard = ({ title, price, features, color, popular }: any) => (
  <View style={[styles.card, popular && styles.popularCard]}>
    {popular && (
      <View style={styles.popularBadge}>
        <Text style={styles.popularBadgeText}>MOST POPULAR</Text>
      </View>
    )}
    <Text style={styles.cardTitle}>{title}</Text>
    <View style={styles.priceContainer}>
      <Text style={styles.priceSymbol}>$</Text>
      <Text style={styles.priceValue}>{price}</Text>
      <Text style={styles.pricePeriod}>/month</Text>
    </View>
    <View style={styles.features}>
      {features.map((f: string, i: number) => (
        <View key={i} style={styles.featureItem}>
          <Ionicons name="checkmark-circle" size={20} color={color} />
          <Text style={styles.featureText}>{f}</Text>
        </View>
      ))}
    </View>
    <TouchableOpacity style={[styles.subscribeBtn, { backgroundColor: color }]}>
      <Text style={styles.subscribeBtnText}>Get Started</Text>
    </TouchableOpacity>
  </View>
);

export default function Pricing() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#1A1A1A", "#000000"]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView edges={["top"]} style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Plans</Text>
        <View style={{ width: 40 }} />
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Upgrade to Pro</Text>
          <Text style={styles.heroSub}>
            Choose the plan that fits your lifestyle.
          </Text>
        </View>

        <PlanCard
          title="Lite"
          price="4.99"
          color="#5856D6"
          features={[
            "Unlimited messages",
            "Basic room discovery",
            "3 room groups",
          ]}
        />

        <PlanCard
          title="Pro"
          price="9.99"
          color="#FF2D55"
          popular={true}
          features={[
            "Everything in Lite",
            "Exclusive VIP badges",
            "Priority proximity discovery",
            "Incognito mode",
          ]}
        />

        <PlanCard
          title="Elite"
          price="19.99"
          color="#FFD700"
          features={[
            "Everything in Pro",
            "Custom room creation",
            "Global room access",
            "Dedicated 24/7 support",
          ]}
        />

        <View style={styles.safeFooter}>
          <Text style={styles.footerNote}>
            Cancel anytime. Secure payment via App Store.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: -0.5,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 60,
  },
  hero: {
    alignItems: "center",
    marginVertical: 40,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: "900",
    color: "#FFF",
    marginBottom: 8,
    letterSpacing: -1,
  },
  heroSub: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 32,
    padding: 32,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  popularCard: {
    borderColor: "#FF2D55",
    borderWidth: 2,
    backgroundColor: "rgba(255, 45, 85, 0.05)",
  },
  popularBadge: {
    position: "absolute",
    top: -12,
    alignSelf: "center",
    backgroundColor: "#FF2D55",
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  popularBadgeText: {
    color: "#FFF",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF",
    marginBottom: 16,
  },
  priceContainer: {
    flexDirection: "row",
    alignItems: "baseline",
    marginBottom: 32,
  },
  priceSymbol: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFF",
  },
  priceValue: {
    fontSize: 48,
    fontWeight: "900",
    color: "#FFF",
    marginHorizontal: 4,
  },
  pricePeriod: {
    fontSize: 16,
    color: "#666",
  },
  features: {
    gap: 16,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    color: "#CCC",
    fontWeight: "500",
  },
  subscribeBtn: {
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
  },
  subscribeBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "800",
  },
  safeFooter: {
    alignItems: "center",
    marginTop: 20,
  },
  footerNote: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
});
