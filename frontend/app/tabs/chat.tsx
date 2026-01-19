/**
 * Chat Tab Screen 
 */

import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';

interface Chat {
  id: string;
  name: string;
  lastMessage?: string;
  lastMessageTime?: any;
  unreadCount?: number;
  avatar?: string;
  isGroup?: boolean;
}

export default function ChatScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const maxContentWidth = 800;
  const isLargeScreen = width > maxContentWidth;

  const [chats, setChats] = useState<Chat[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadChats = useCallback(async () => {
    try {
      const data = await firestoreService.query<Chat>('chats', [
        firestoreService.orderBy('lastMessageTime', 'desc'),
        firestoreService.limit(50),
      ]);
      setChats(data || []);
    } catch (error) {
      console.error('Error loading chats:', error);
      // Dummy data for visual demo if firebase is not ready
      setChats([
        { id: '1', name: 'Legal Board', lastMessage: 'Meeting at 5 PM', unreadCount: 2, isGroup: true, lastMessageTime: new Date() },
        { id: '2', name: 'Admin Dept', lastMessage: 'Files received', unreadCount: 0, isGroup: true, lastMessageTime: new Date() },
        { id: '3', name: 'John Doe (Client)', lastMessage: 'Thank you for your help!', unreadCount: 0, isGroup: false, lastMessageTime: new Date() }
      ]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadChats();
    setRefreshing(false);
  };

  const formatTime = (time: any) => {
    if (!time) return '';
    const date = time.toDate ? time.toDate() : new Date(time);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderChat = ({ item, index }: { item: Chat, index: number }) => (
    <Animated.View
      entering={FadeInUp.delay(index * 50)}
      layout={Layout.springify()}
      style={[isLargeScreen && { alignSelf: 'center', width: '100%', maxWidth: maxContentWidth }]}
    >
      <TouchableOpacity
        style={[styles.chatCard, { backgroundColor: colors.card }]}
        onPress={() => router.push(`/chat/${item.id}`)}
      >
        <View style={[styles.avatar, { backgroundColor: colors.tint + '15' }]}>
          <Ionicons
            name={item.isGroup ? 'people' : 'person'}
            size={24}
            color={colors.tint}
          />
        </View>
        <View style={styles.chatInfo}>
          <View style={styles.chatHeader}>
            <Text style={[styles.chatName, { color: colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            <Text style={[styles.chatTime, { color: colors.icon }]}>
              {formatTime(item.lastMessageTime)}
            </Text>
          </View>
          <View style={styles.chatFooter}>
            <Text style={[styles.lastMessage, { color: colors.icon }]} numberOfLines={1}>
              {item.lastMessage}
            </Text>
            {item.unreadCount ? item.unreadCount > 0 && (
              <View style={[styles.unreadBadge, { backgroundColor: colors.tint }]}>
                <Text style={styles.unreadText}>{item.unreadCount}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Messages</Text>
          <Text style={[styles.headerSubtitle, { color: colors.icon }]}>Connect with your legal team</Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.tint }]} onPress={() => router.push('/chat/create-group')}>
          <Ionicons name="chatbox-ellipses" size={20} color="#FFF" />
        </TouchableOpacity>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={chats}
          renderItem={renderChat}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="chatbubbles-outline" size={64} color={colors.icon} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>No conversations yet</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 16, fontWeight: '500', opacity: 0.7 },
  addBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 20,
    marginBottom: 12,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 10 },
      android: { elevation: 2 },
    }),
  },
  avatar: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  chatInfo: { flex: 1, height: 56, justifyContent: 'center' },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  chatName: { fontSize: 17, fontWeight: '700' },
  chatTime: { fontSize: 12, fontWeight: '600', opacity: 0.6 },
  chatFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lastMessage: { fontSize: 14, fontWeight: '500', flex: 1 },
  unreadBadge: { minWidth: 20, height: 20, borderRadius: 10, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 6, marginLeft: 8 },
  unreadText: { color: '#FFF', fontSize: 11, fontWeight: '800' },

  emptyContainer: { padding: 40, alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 16 },
});
