import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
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

const StatCard = ({ icon, label, value, color }: any) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: color + "20" }]}>
      <Ionicons name={icon} size={20} color={color} />
    </View>
    <View>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  </View>
);

export default function RoomDetails() {
  const { roomName } = useLocalSearchParams();

  // Mock data for the room
  const [stats, setStats] = useState({
    activeUsers: Math.floor(Math.random() * 50) + 10,
    totalMessages: Math.floor(Math.random() * 1000) + 500,
    avgStay: "12m",
    popularity: "High",
  });

  const handleJoin = () => {
    router.push({
      pathname: "/chat",
      params: { roomName: roomName as string },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#000000", "#0B1120"]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView edges={["top"]} style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="chevron-back" size={28} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Room Details</Text>
        <View style={{ width: 40 }} />
      </SafeAreaView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroSection}>
          <View style={styles.roomIconLarge}>
            <Text style={styles.roomIconText}>
              {(roomName as string)?.[0] || "#"}
            </Text>
          </View>
          <Text style={styles.roomName}>{roomName || "Current Room"}</Text>
          <View style={styles.liveBadge}>
            <View style={styles.pulseDot} />
            <Text style={styles.liveText}>LIVE & ACTIVE</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard
            icon="people"
            label="Active Now"
            value={stats.activeUsers}
            color="#00FBFF"
          />
          <StatCard
            icon="chatbubbles"
            label="Messages"
            value={stats.totalMessages}
            color="#FF2D55"
          />
          <StatCard
            icon="time"
            label="Avg. Stay"
            value={stats.avgStay}
            color="#5856D6"
          />
          <StatCard
            icon="trending-up"
            label="Popularity"
            value={stats.popularity}
            color="#4CD964"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>About this Room</Text>
          <Text style={styles.description}>
            This is a real-time, proximity-based chat room. Messages are
            ephemeral and anonymous. Connect with people around you instantly.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Rules</Text>
          <View style={styles.ruleItem}>
            <Ionicons name="shield-checkmark" size={16} color="#999" />
            <Text style={styles.ruleText}>Be respectful to others</Text>
          </View>
          <View style={styles.ruleItem}>
            <Ionicons name="eye-off" size={16} color="#999" />
            <Text style={styles.ruleText}>No personal PII sharing</Text>
          </View>
          <View style={styles.ruleItem}>
            <Ionicons name="flame" size={16} color="#999" />
            <Text style={styles.ruleText}>Keep it fun and casual</Text>
          </View>
        </View>

        <TouchableOpacity style={styles.joinActionBtn} onPress={handleJoin}>
          <Text style={styles.joinActionText}>JOIN THE WAVE 🌊</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.reportBtn}>
          <Text style={styles.reportBtnText}>Report Room Issues</Text>
        </TouchableOpacity>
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
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "800",
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 60,
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 40,
  },
  roomIconLarge: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  roomIconText: {
    fontSize: 40,
    color: "#FFF",
    fontWeight: "900",
  },
  roomName: {
    fontSize: 28,
    fontWeight: "900",
    color: "#FFF",
    marginBottom: 12,
  },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 251, 255, 0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0, 251, 255, 0.3)",
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#00FBFF",
    marginRight: 8,
  },
  liveText: {
    color: "#00FBFF",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 16,
    marginBottom: 40,
  },
  statCard: {
    width: (width - 64) / 2,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.05)",
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  statLabel: {
    color: "#666",
    fontSize: 10,
    fontWeight: "600",
  },
  statValue: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "800",
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 16,
  },
  description: {
    color: "#999",
    fontSize: 14,
    lineHeight: 22,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  ruleText: {
    color: "#CCC",
    fontSize: 14,
  },
  joinActionBtn: {
    marginTop: 10,
    marginBottom: 20,
    borderRadius: 20,
    padding: 18,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 251, 255, 0.5)",
    backgroundColor: "rgba(0, 251, 255, 0.05)",
  },
  joinActionText: {
    color: "#00FBFF",
    fontSize: 16,
    fontWeight: "900",
    letterSpacing: 1,
  },
  reportBtn: {
    marginTop: 20,
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(255, 59, 48, 0.3)",
  },
  reportBtnText: {
    color: "#FF3B30",
    fontSize: 14,
    fontWeight: "700",
  },
});
