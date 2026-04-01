import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
    Animated,
    Dimensions,
    Easing,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

const RoomNode = ({ name, distance, x, y, delay, onHide }: any) => {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade & Scale In
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        delay,
        useNativeDriver: true,
        tension: 50,
        friction: 7,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 800,
        delay,
        useNativeDriver: true,
      }),
      // Gentle floating motion
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: 1,
            duration: 2500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 2500,
            useNativeDriver: true,
            easing: Easing.inOut(Easing.ease),
          }),
        ]),
      ),
    ]).start();

    // Fade Out & Hide after some time (to simulate "scanning" new areas)
    const hideTimer = setTimeout(
      () => {
        Animated.parallel([
          Animated.timing(scale, {
            toValue: 0.5,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 800,
            useNativeDriver: true,
          }),
        ]).start(() => onHide && onHide());
      },
      12000 + Math.random() * 5000,
    );

    return () => clearTimeout(hideTimer);
  }, []);

  const translateY = floatAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -15],
  });

  return (
    <Animated.View
      style={[
        styles.roomNode,
        {
          left: x,
          top: y,
          opacity,
          transform: [{ scale }, { translateY }],
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.8}
        style={styles.roomNodeInner}
        onPress={() => {
          // Navigating to Room Details as requested
          router.push({
            pathname: "/room-details",
            params: { roomName: name },
          });
        }}
      >
        <View style={styles.roomIcon}>
          <Text style={styles.roomIconText}>{name[0]}</Text>
        </View>
        <View style={styles.roomInfoMini}>
          <Text style={styles.roomNodeName} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.distBadge}>
            <Ionicons name="location" size={8} color="#00FBFF" />
            <Text style={styles.roomNodeDist}>{distance}m</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function NearbyHub() {
  const [discovered, setDiscovered] = useState<any[]>([]);
  const radarAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Continuous Radar Pulse Animation
    Animated.loop(
      Animated.timing(radarAnim, {
        toValue: 1,
        duration: 3500,
        useNativeDriver: true,
        easing: Easing.linear,
      }),
    ).start();

    const addMockRoom = () => {
      const rooms = [
        "Met Gala 🎩",
        "Tech Hub 💻",
        "VIP Lounge 🥂",
        "Chill Zone 🍹",
        "Gaming Cave 🎮",
      ];

      const findSafePosition = (
        existing: any[],
      ): { x: number; y: number } | null => {
        for (let i = 0; i < 10; i++) {
          const x = 20 + Math.random() * (width - 180);
          let y = 100 + Math.random() * (height - 350);

          // Avoid the center radar area
          if (Math.abs(y - height / 2) < 120 && Math.abs(x - width / 2) < 100) {
            continue;
          }

          // Collision detection with existing rooms (min 80px distance)
          const tooClose = existing.some((room) => {
            const dx = room.x - x;
            const dy = room.y - y;
            return Math.sqrt(dx * dx + dy * dy) < 80;
          });

          if (!tooClose) return { x, y };
        }
        return null;
      };

      setDiscovered((prev) => {
        const roomName = rooms[Math.floor(Math.random() * rooms.length)];
        const pos = findSafePosition(prev);
        if (!pos) return prev;

        const newRoom = {
          id: Date.now() + Math.random(),
          name: roomName,
          dist: Math.floor(5 + Math.random() * 50),
          x: pos.x,
          y: pos.y,
        };
        return [...prev.slice(-3), newRoom];
      });
    };

    const initial = setTimeout(() => {
      addMockRoom();
      setTimeout(addMockRoom, 2500);
    }, 1000);

    const discoveryInterval = setInterval(addMockRoom, 8000);

    return () => {
      clearTimeout(initial);
      clearInterval(discoveryInterval);
    };
  }, []);

  const removeRoom = (id: number) => {
    setDiscovered((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={["#000", "#111"]}
        style={StyleSheet.absoluteFill}
      />

      {/* DISCOVERY NODES (STAY IN BACKGROUND) */}
      <View style={StyleSheet.absoluteFill}>
        {discovered.map((room) => (
          <RoomNode
            key={room.id}
            name={room.name}
            distance={room.dist}
            x={room.x}
            y={room.y}
            delay={0}
            onHide={() => removeRoom(room.id)}
          />
        ))}
      </View>

      {/* SONAR EFFECTS (CENTERED ON ICON) */}
      <View style={styles.radarContainer}>
        <View style={styles.centerRef}>
          {/* Radar Pulses behind ICON */}
          <View style={styles.pulseAnchor}>
            <Animated.View
              style={[
                styles.pulse,
                {
                  transform: [
                    {
                      scale: radarAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 8],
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
            <Animated.View
              style={[
                styles.pulse,
                {
                  transform: [
                    {
                      scale: radarAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 5],
                      }),
                    },
                  ],
                  opacity: radarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.4, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.pulse,
                {
                  transform: [
                    {
                      scale: radarAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 2.5],
                      }),
                    },
                  ],
                  opacity: radarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.2, 0],
                  }),
                },
              ]}
            />
          </View>

          <View style={styles.userDot}>
            <Ionicons name="navigate" size={28} color="#00FBFF" />
          </View>
          <Text style={styles.scanningText}>SCANNING WAVOO...</Text>
        </View>
      </View>

      <SafeAreaView edges={["top"]} style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons
            name="close-circle"
            size={36}
            color="rgba(255,255,255,0.4)"
          />
        </TouchableOpacity>
      </SafeAreaView>

      <View style={styles.bottomCard}>
        <Text style={styles.hubTitle}>Nearby Radar</Text>
        <Text style={styles.hubSub}>
          Connecting to local signals. Tap a node to see room details instantly.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  backButton: {
    padding: 4,
  },
  radarContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  pulseAnchor: {
    position: "absolute",
    width: 60,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    top: 0,
  },
  pulse: {
    position: "absolute",
    width: 50, // Slightly smaller pulse for better focus
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: "rgba(0, 251, 255, 0.5)",
  },
  centerRef: {
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
  userDot: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(0, 251, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(0, 251, 255, 0.5)",
    shadowColor: "#00FBFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 20,
  },
  scanningText: {
    color: "rgba(0, 251, 255, 0.6)",
    fontSize: 10,
    fontWeight: "900",
    letterSpacing: 2,
    marginTop: 16,
  },
  roomNode: {
    position: "absolute",
    zIndex: 20,
  },
  roomNodeInner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    padding: 8,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
    maxWidth: 160,
    shadowColor: "#FFF",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
  },
  roomIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FFF",
    justifyContent: "center",
    alignItems: "center",
  },
  roomIconText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#000",
  },
  roomInfoMini: {
    marginLeft: 10,
    flexShrink: 1,
  },
  roomNodeName: {
    color: "#FFF",
    fontSize: 13,
    fontWeight: "700",
  },
  roomNodeDist: {
    color: "#00FBFF",
    fontSize: 10,
    fontWeight: "900",
    marginLeft: 2,
  },
  distBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0, 251, 255, 0.15)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 2,
    alignSelf: "flex-start",
  },
  bottomCard: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingBottom: 48,
    paddingTop: 32,
    backgroundColor: "rgba(0,0,0,0.85)",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  hubTitle: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
    marginBottom: 8,
  },
  hubSub: {
    color: "#999",
    fontSize: 14,
    lineHeight: 22,
  },
});
