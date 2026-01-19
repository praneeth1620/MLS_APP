/**
 * Chatbot Tab Screen
 */

import { ChatBubble } from '@/components/chat/ChatBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { useTheme } from '@/hooks/useTheme';
import { chatbotApi, ChatMessage } from '@/services/api/chatbotApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  useWindowDimensions,
  View
} from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

export default function ChatbotScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const maxChatWidth = 800; // Limit chat width on large screens
  const isLargeScreen = width > maxChatWidth;

  const initialMessages: ChatMessage[] = [
    {
      id: '1',
      role: 'assistant',
      content: "Hello! I'm your Legal AI assistant. I can help you summarize cases, check legal codes, or manage your schedule. How can I assist today?",
      timestamp: new Date().toISOString(),
    },
  ];
  const [messages, setMessages] = useState(initialMessages);
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList<ChatMessage>>(null);

  useEffect(() => {
    // Scroll to bottom when new message is added
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const handleSend = async (message: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await chatbotApi.sendMessage(message);
      setMessages((prev) => [...prev, response]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString() + '-error',
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again later or check your connection.',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <View style={[styles.mainContainer, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 80}
      >
        <View style={styles.contentWrapper}>
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerInfo}>
              <View style={[styles.aiIcon, { backgroundColor: colors.tint + '15' }]}>
                <Ionicons name="sparkles" size={20} color={colors.tint} />
              </View>
              <View>
                <Text style={[styles.headerTitle, { color: colors.text }]}>AI Assistant</Text>
                <View style={styles.statusRow}>
                  <View style={styles.onlineDot} />
                  <Text style={[styles.statusText, { color: colors.icon }]}>Always active</Text>
                </View>
              </View>
            </View>
          </View>

          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={({ item }) => (
              <View style={[isLargeScreen && { alignSelf: 'center', width: '100%', maxWidth: maxChatWidth }]}>
                <ChatBubble
                  message={item.content}
                  isOwn={item.role === 'user'}
                  timestamp={formatTime(item.timestamp)}
                />
              </View>
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[styles.messagesContainer, isLargeScreen && { paddingHorizontal: 0 }]}
            ListFooterComponent={loading ? (
              <Animated.View entering={FadeIn} style={[styles.loaderContainer, isLargeScreen && { alignSelf: 'center', maxWidth: maxChatWidth, width: '100%' }]}>
                <ActivityIndicator size="small" color={colors.tint} />
                <Text style={[styles.loaderText, { color: colors.icon }]}>Thinking...</Text>
              </Animated.View>
            ) : null}
          />

          <View style={[styles.inputWrapper, isLargeScreen && { alignSelf: 'center', maxWidth: maxChatWidth, width: '100%' }]}>
            <MessageInput onSend={handleSend} disabled={loading} />
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1 },
  container: { flex: 1 },
  contentWrapper: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aiIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 22, fontWeight: '800', letterSpacing: -0.5 },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  onlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#10B981' },
  statusText: { fontSize: 13, fontWeight: '600' },

  messagesContainer: { padding: 20, paddingBottom: 40 },
  loaderContainer: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 10 },
  loaderText: { fontSize: 13, fontWeight: '600' },

  inputWrapper: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 30 : 16,
    paddingTop: 10,
  },
});
