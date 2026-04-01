import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

// Helper to convert hex to rgba for Android stability
const hexToRgba = (hex: string, opacity: number) => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
};

// Grid Background Component
const GridBackground = () => {
  const gridSize = 40;
  const verticalLines = Math.ceil(width / gridSize);
  const horizontalLines = Math.ceil(height / gridSize);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {[...Array(verticalLines)].map((_, i) => (
        <View
          key={`v-${i}`}
          style={[
            styles.gridLine,
            { left: i * gridSize, width: 1, height: "100%" },
          ]}
        />
      ))}
      {[...Array(horizontalLines)].map((_, i) => (
        <View
          key={`h-${i}`}
          style={[
            styles.gridLine,
            { top: i * gridSize, height: 1, width: "100%" },
          ]}
        />
      ))}
    </View>
  );
};

// Floating Bubble Component
const FloatingBubble = ({
  icon,
  delay,
  startPos,
  color,
}: {
  icon: any;
  delay: number;
  startPos: { x: number; y: number };
  color: string;
}) => {
  const moveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(moveAnim, {
          toValue: 1,
          duration: 3000 + Math.random() * 2000,
          useNativeDriver: true,
          delay: delay,
        }),
        Animated.timing(moveAnim, {
          toValue: 0,
          duration: 3000 + Math.random() * 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  const translateY = moveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -20 - Math.random() * 30],
  });

  return (
    <Animated.View
      style={[
        styles.floatingBubble,
        {
          left: startPos.x,
          top: startPos.y,
          transform: [{ translateY }],
          backgroundColor: hexToRgba(color, 0.08),
          borderColor: hexToRgba(color, 0.2),
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={color} />
    </Animated.View>
  );
};

export default function Home() {
  const [activity, setActivity] = useState("3 people are chatting nearby...");
  const [avatarSeed, setAvatarSeed] = useState("seed1");
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const avatarFadeAnim = useRef(new Animated.Value(1)).current;
  const colorAnim = useRef(new Animated.Value(0)).current;
  const radarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Radar pulse animation
    Animated.loop(
      Animated.timing(radarAnim, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      }),
    ).start();

    // Pulse animation for the logo
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    // Avatar cycling logic (Now slower: 5s)
    const seeds = ["Felix", "Aria", "Leo", "Maya", "Zoe", "Max"];
    let seedIndex = 0;
    const avatarInterval = setInterval(() => {
      Animated.timing(avatarFadeAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start(() => {
        seedIndex = (seedIndex + 1) % seeds.length;
        setAvatarSeed(seeds[seedIndex]);

        // Cycle background color too
        Animated.timing(colorAnim, {
          toValue: (seedIndex / (seeds.length - 1)) * 100,
          duration: 1000,
          useNativeDriver: false,
        }).start();

        Animated.timing(avatarFadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      });
    }, 5000);

    const activities = [
      "3 people are chatting nearby...",
      "Someone just joined the room! 👋",
      "SilentWolf is typing...",
      "A new anonymous room is active!",
    ];
    let i = 0;

    const interval = setInterval(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start(() => {
        i = (i + 1) % activities.length;
        setActivity(activities[i]);
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }).start();
      });
    }, 4000);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();

    return () => {
      clearInterval(interval);
      clearInterval(avatarInterval);
    };
  }, []);

  const handleEnter = () => {
    const names = ["CoolTiger", "FastLion", "SilentWolf", "CrazyEagle"];
    const randomName = names[Math.floor(Math.random() * names.length)];
    const randomNum = Math.floor(Math.random() * 1000);
    const username = `${randomName}${randomNum}`;

    router.push({
      pathname: "/chat",
      params: { username },
    });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* Aesthetic Grid Background */}
      <GridBackground />

      {/* Floating Bubbles in background */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <FloatingBubble
          icon="heart"
          delay={0}
          startPos={{ x: width * 0.1, y: height * 0.2 }}
          color="#FF2D55"
        />
        <FloatingBubble
          icon="chatbubble"
          delay={500}
          startPos={{ x: width * 0.8, y: height * 0.15 }}
          color="#007AFF"
        />
        <FloatingBubble
          icon="person"
          delay={1000}
          startPos={{ x: width * 0.15, y: height * 0.7 }}
          color="#5856D6"
        />
        <FloatingBubble
          icon="send"
          delay={200}
          startPos={{ x: width * 0.75, y: height * 0.6 }}
          color="#34C759"
        />
        <FloatingBubble
          icon="happy"
          delay={800}
          startPos={{ x: width * 0.4, y: height * 0.85 }}
          color="#FF9500"
        />
        <FloatingBubble
          icon="mic"
          delay={1200}
          startPos={{ x: width * 0.85, y: height * 0.4 }}
          color="#AF52DE"
        />
      </View>

      <SafeAreaView style={styles.inner}>
        {/* Activity Capsule */}
        <Animated.View style={[styles.capsule, { opacity: fadeAnim }]}>
          <View style={styles.dot} />
          <Text style={styles.capsuleText}>{activity}</Text>
        </Animated.View>

        <View style={styles.heroSection}>
          <View style={styles.genZLogoContainer}>
            {/* Radar Rings */}
            {[0, 1].map((i) => (
              <Animated.View
                key={i}
                style={[
                  styles.radarRing,
                  {
                    transform: [
                      {
                        scale: radarAnim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [1, 1.8 + i * 0.4],
                        }),
                      },
                    ],
                    opacity: radarAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.6, 0],
                    }),
                  },
                ]}
              />
            ))}

            <Animated.View
              style={[
                styles.logoCircle,
                {
                  backgroundColor: colorAnim.interpolate({
                    inputRange: [0, 20, 40, 60, 80, 100],
                    outputRange: [
                      "#F0F9FF", // Light Sky
                      "#FFF1F2", // Light Rose
                      "#F5F3FF", // Light Violet
                      "#F0FDF4", // Light Mint
                      "#FFFBEB", // Light Amber
                      "#F0F9FF",
                    ],
                  }),
                },
              ]}
            >
              <Animated.View
                style={[
                  {
                    transform: [{ scale: pulseAnim }],
                    opacity: avatarFadeAnim,
                  },
                ]}
              >
                <Image
                  source={{
                    uri: `https://api.dicebear.com/7.x/lorelei/png?seed=${avatarSeed}`,
                  }}
                  style={styles.logoAvatar}
                />
              </Animated.View>
            </Animated.View>
            <View style={styles.logoBubble}>
              <Ionicons name="chatbubble-sharp" size={20} color="#fff" />
            </View>
            <View style={styles.genZBadge}>
              <Text style={styles.genZBadgeText}>Nearby</Text>
            </View>
          </View>
          <Text style={styles.title}>Wavoo</Text>
          <Text style={styles.subtitle}>
            Connect anonymously. No strings. Just vibes. ⚡️
          </Text>
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleEnter}
          activeOpacity={0.9}
        >
          <Text style={styles.buttonText}>Enter Nearby Room</Text>
          <View style={styles.arrowContainer}>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </View>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Ionicons name="shield-checkmark" size={16} color="#45df788c" />
          <Text style={styles.footerText}>Secure & Anonymous</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  gridLine: {
    position: "absolute",
    backgroundColor: "rgba(0,0,0,0.03)", // Extremely subtle grid
  },
  inner: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  floatingBubble: {
    position: "absolute",
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F9F9F9",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
    borderWidth: 1,
    borderColor: "#F0F0F0",
  },
  capsule: {
    position: "absolute",
    top: 60,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8F9FA",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "#EEEEEE",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#10B981",
    marginRight: 10,
  },
  capsuleText: {
    fontSize: 14,
    color: "#4B5563",
    fontWeight: "700",
  },
  heroSection: {
    alignItems: "center",
    marginBottom: 80,
    zIndex: 2,
  },
  genZLogoContainer: {
    marginBottom: 40,
    width: 160,
    height: 160,
    justifyContent: "center",
    alignItems: "center",
  },
  logoCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    borderWidth: 2,
    borderColor: "#FFF",
    overflow: "hidden",
  },
  logoAvatar: {
    width: 120, // Bigger avatar
    height: 120,
    borderRadius: 60,
  },
  logoBubble: {
    position: "absolute",
    bottom: 0,
    left: "50%",
    marginLeft: -20,
    width: 40, // Smaller bubble
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#fff",
    zIndex: 20,
  },
  radarRing: {
    position: "absolute",
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 2,
    borderColor: "rgba(0, 0, 0, 0.1)",
  },
  genZBadge: {
    position: "absolute",
    top: 5,
    left: 5,
    backgroundColor: "#000",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    transform: [{ rotate: "-10deg" }],
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  genZBadgeText: {
    color: "#00FFD1", // Neon Cyan
    fontSize: 12,
    fontWeight: "900",
    textTransform: "uppercase",
    fontStyle: "italic",
  },
  title: {
    fontSize: 52,
    fontWeight: "900",
    color: "#000",
    letterSpacing: -2,
  },
  subtitle: {
    fontSize: 18,
    color: "#777",
    textAlign: "center",
    marginTop: 16,
    lineHeight: 26,
    paddingHorizontal: 30,
    fontWeight: "500",
  },
  button: {
    width: "100%",
    height: 64,
    backgroundColor: "#000",
    borderRadius: 20,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingRight: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
    zIndex: 2,
  },
  buttonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  arrowContainer: {
    marginLeft: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  footer: {
    position: "absolute",
    bottom: 40,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    zIndex: 2,
  },
  footerText: {
    fontSize: 14,
    color: "#BBB",
    fontWeight: "600",
  },
});
