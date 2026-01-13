/**
 * Chat Detail Screen
 */

import { ChatBubble } from '@/components/chat/ChatBubble';
import { MessageInput } from '@/components/chat/MessageInput';
import { Loader } from '@/components/ui/Loader';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface Message {
  id: string;
  text: string;
  senderId: string;
  senderName: string;
  timestamp: Date;
  mediaUrl?: string;
}

export default function ChatDetailScreen() {
  const { chatId } = useLocalSearchParams<{ chatId: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatName, setChatName] = useState('Chat');
  const flatListRef = useRef<FlatList>(null);
  const { user } = useAuth();

  useEffect(() => {
    loadChat();
    subscribeToMessages();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatId]);

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  const loadChat = async () => {
    try {
      const chat = await firestoreService.getById('chats', chatId);
      if (chat) {
        setChatName(chat.name || 'Chat');
      }
    } catch (error) {
      console.error('Error loading chat:', error);
    } finally {
      setLoading(false);
    }
  };

  const subscribeToMessages = () => {
    return firestoreService.subscribe<Message>(
      `chats/${chatId}/messages`,
      (data) => {
        setMessages(data.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime()));
      },
      [firestoreService.orderBy('timestamp', 'asc')]
    );
  };

  const handleSend = async (text: string) => {
    try {
      const message: Omit<Message, 'id' | 'timestamp'> = {
        text,
        senderId: user?.uid || '',
        senderName: user?.displayName || 'User',
      };
      await firestoreService.create(`chats/${chatId}/messages`, Date.now().toString(), message);

      // Update chat last message
      await firestoreService.update('chats', chatId, {
        lastMessage: text,
        lastMessageTime: new Date(),
      });
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleMediaSelect = async (uri: string) => {
    // Handle media upload and send
    console.log('Media selected:', uri);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  if (loading) {
    return <Loader fullScreen message="Loading chat..." />;
  }

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.icon + '30' }]}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>{chatName}</Text>
        <TouchableOpacity>
          <Ionicons name="call-outline" size={24} color={colors.tint} />
        </TouchableOpacity>
      </View>

      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={({ item }) => (
          <ChatBubble
            message={item.text}
            isOwn={item.senderId === user?.uid}
            senderName={item.senderId !== user?.uid ? item.senderName : undefined}
            timestamp={formatTime(item.timestamp)}
          />
        )}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesContainer}
      />

      <MessageInput onSend={handleSend} onMediaSelect={handleMediaSelect} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    borderBottomWidth: 1,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 16,
  },
  messagesContainer: {
    padding: 16,
  },
});

