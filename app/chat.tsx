import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import io from "socket.io-client";

const SOCKET_URL =
  Platform.OS === "android"
    ? "http://192.168.1.159:3001"
    : "http://192.168.1.159:3001";

export default function Chat() {
  const { username } = useLocalSearchParams();
  const insets = useSafeAreaInsets();

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  const socketRef = useRef<any>(null);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    console.log("[SOCKET] Attempting to connect to:", SOCKET_URL);
    // Initialize socket
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"], // Try websocket only for more stability
    });

    socketRef.current.on("connect", () => {
      console.log("[SOCKET] Connected! ID:", socketRef.current.id);
      // Join the nearby room
      socketRef.current.emit("join_room", "nearby");
      console.log("[SOCKET] Emitted join_room: nearby");
    });

    socketRef.current.on("connect_error", (err: any) => {
      console.error("[SOCKET] Connection error:", err.message);
    });

    // Listen for messages
    socketRef.current.on("receive_message", (data: any) => {
      console.log("[SOCKET] Message received from server:", data);
      const isMe = data.username === username;
      const newMessage = {
        id: Date.now().toString() + Math.random(),
        text: data.text,
        sender: isMe ? "me" : "other",
        username: data.username,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, newMessage]);

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });

    return () => {
      socketRef.current.disconnect();
    };
  }, [username]);

  useEffect(() => {
    console.log("[STATE] Messages updated:", messages);
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 200);
    }
  }, [messages]);

  const handleBack = () => {
    Alert.alert(
      "Leave Room",
      "Are you sure you want to leave this chat room?",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Leave", style: "destructive", onPress: () => router.back() },
      ],
    );
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const data = {
      room: "nearby",
      username: username,
      text: message,
    };

    // Emit message to server
    console.log("[SOCKET] Sending message:", data);
    socketRef.current.emit("send_message", data);
    setMessage("");
  };

  const renderItem = ({ item }: { item: any }) => {
    const isMe = item.sender === "me";

    return (
      <View
        style={[
          styles.messageWrapper,
          isMe ? styles.rightWrapper : styles.leftWrapper,
        ]}
      >
        <View
          style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}
        >
          {!isMe && <Text style={styles.senderName}>{item.username}</Text>}
          <Text style={isMe ? styles.myText : styles.otherText}>
            {item.text}
          </Text>
          <Text style={[styles.time, isMe ? styles.myTime : styles.otherTime]}>
            {item.time}
          </Text>
        </View>
      </View>
    );
  };

  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  );

  useEffect(() => {
    const clockInterval = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    }, 60000); // Update every minute

    return () => clearInterval(clockInterval);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      {/* HEADER */}
      <SafeAreaView edges={["top"]} style={styles.headerContainer}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color="#000" />
          </TouchableOpacity>
          <View style={styles.headerInfo}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {(username as string)?.[0] || "U"}
              </Text>
            </View>
            <View>
              <Text style={styles.headerUsername}>{username || "User"}</Text>
              <Text style={styles.onlineStatus}>Online • {currentTime}</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.menuButton}>
            <Ionicons name="ellipsis-vertical" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </SafeAreaView>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* INPUT */}
        <View
          style={[
            styles.inputArea,
            {
              paddingBottom: isKeyboardVisible
                ? 12
                : insets.bottom > 0
                  ? insets.bottom
                  : 12,
            },
          ]}
        >
          <View style={styles.inputWrapper}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder="Type a message..."
              placeholderTextColor="#999"
              style={styles.input}
              multiline
            />

            <TouchableOpacity
              style={[styles.sendBtn, !message.trim() && styles.disabledSend]}
              onPress={sendMessage}
              disabled={!message.trim()}
            >
              <Ionicons name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F2F4F7",
  },
  headerContainer: {
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EAEAEA",
  },
  header: {
    height: 64,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
  },
  backButton: {
    padding: 4,
  },
  headerInfo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  headerUsername: {
    fontSize: 18,
    fontWeight: "700",
    color: "#000",
  },
  onlineStatus: {
    fontSize: 12,
    color: "#4CAF50",
    fontWeight: "500",
  },
  menuButton: {
    padding: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  messageWrapper: {
    marginBottom: 16,
    flexDirection: "row",
    width: "100%",
  },
  leftWrapper: {
    justifyContent: "flex-start",
  },
  rightWrapper: {
    justifyContent: "flex-end",
  },
  bubble: {
    maxWidth: "80%",
    padding: 12,
    borderRadius: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  myBubble: {
    backgroundColor: "#000",
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: "#FFF",
    borderBottomLeftRadius: 4,
  },
  myText: {
    color: "#FFF",
    fontSize: 15,
    lineHeight: 20,
  },
  otherText: {
    color: "#333",
    fontSize: 15,
    lineHeight: 20,
  },
  time: {
    fontSize: 10,
    marginTop: 4,
    alignSelf: "flex-end",
  },
  myTime: {
    color: "rgba(255,255,255,0.6)",
  },
  otherTime: {
    color: "#999",
  },
  senderName: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#5856D6",
    marginBottom: 4,
  },
  inputArea: {
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#EAEAEA",
    paddingTop: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: "#F2F4F7",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    fontSize: 16,
    color: "#333",
  },
  sendBtn: {
    height: 44,
    width: 44,
    borderRadius: 22,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  disabledSend: {
    backgroundColor: "#CCC",
  },
});
