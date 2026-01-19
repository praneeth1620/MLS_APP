/**
 * Work Tab Screen 
 */

import { useTheme } from '@/hooks/useTheme';
import { Work, workApi } from '@/services/api/workApi';
import { Ionicons } from '@expo/vector-icons';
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

export default function WorkScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [workItems, setWorkItems] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [error, setError] = useState<string | null>(null);

  const loadWork = useCallback(async () => {
    try {
      setError(null);
      const data = await workApi.getAll();
      let filtered = data;
      if (filter !== 'all') {
        filtered = data.filter((item) => item.status === filter);
      }
      setWorkItems(filtered || []);
    } catch (error: any) {
      console.error('Error loading work:', error);
      setError(error.message || 'Failed to load work items.');
      setWorkItems([]);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadWork();
  }, [loadWork]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadWork();
    setRefreshing(false);
  };

  const getStatusColor = (status: Work['status']) => {
    switch (status) {
      case 'pending': return '#F59E0B';
      case 'in_progress': return '#3B82F6';
      case 'completed': return '#10B981';
      case 'cancelled': return '#EF4444';
      default: return colors.icon;
    }
  };

  const getPriorityInfo = (priority: Work['priority']) => {
    switch (priority) {
      case 'urgent': return { color: '#EF4444', icon: 'flash' };
      case 'high': return { color: '#F59E0B', icon: 'arrow-up' };
      case 'medium': return { color: '#3B82F6', icon: 'remove' };
      case 'low': return { color: '#6B7280', icon: 'arrow-down' };
      default: return { color: colors.icon, icon: 'help' };
    }
  };

  const renderWork = ({ item, index }: { item: Work, index: number }) => {
    const priorityInfo = getPriorityInfo(item.priority);
    return (
      <Animated.View
        entering={FadeInUp.delay(index * 50)}
        layout={Layout.springify()}
        style={[styles.workCardContainer, isTablet && { width: '48%', marginHorizontal: '1%' }]}
      >
        <TouchableOpacity style={[styles.workCard, { backgroundColor: colors.card }]}>
          <View style={styles.workHeader}>
            <View style={[styles.priorityTag, { backgroundColor: priorityInfo.color + '15' }]}>
              <Ionicons name={priorityInfo.icon as any} size={12} color={priorityInfo.color} />
              <Text style={[styles.priorityTagText, { color: priorityInfo.color }]}>{item.priority}</Text>
            </View>
            <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
          </View>

          <Text style={[styles.workTitle, { color: colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>

          {item.description && (
            <Text style={[styles.workDescription, { color: colors.icon }]} numberOfLines={2}>
              {item.description}
            </Text>
          )}

          <View style={[styles.workFooter, { borderTopColor: colors.border }]}>
            <View style={styles.footerItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.icon} />
              <Text style={[styles.footerText, { color: colors.icon }]}>
                {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'No date'}
              </Text>
            </View>
            <View style={[styles.statusTag, { backgroundColor: getStatusColor(item.status) + '15' }]}>
              <Text style={[styles.statusTagText, { color: getStatusColor(item.status) }]}>{item.status}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Tasks</Text>
          <Text style={[styles.headerSubtitle, { color: colors.icon }]}>Track your daily assignments</Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.tint }]}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.filterBar}>
        <FlatList
          data={['all', 'pending', 'in_progress', 'completed']}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setFilter(item as any)}
              style={[
                styles.filterChip,
                { backgroundColor: filter === item ? colors.tint : colors.card },
                filter !== item && { borderWidth: 1, borderColor: colors.border }
              ]}
            >
              <Text style={[styles.filterChipText, { color: filter === item ? '#FFF' : colors.text }]}>
                {item.charAt(0).toUpperCase() + item.slice(1).replace('_', ' ')}
              </Text>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item}
        />
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={workItems}
          renderItem={renderWork}
          keyExtractor={(item) => item.id}
          numColumns={isTablet ? 2 : 1}
          key={isTablet ? 'tablet' : 'phone'}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="checkmark-done-circle-outline" size={64} color={colors.icon} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>All caught up!</Text>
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

  filterBar: { marginBottom: 16 },
  filterList: { paddingHorizontal: 24, gap: 10 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12 },
  filterChipText: { fontSize: 13, fontWeight: '700' },

  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  workCardContainer: { marginBottom: 16 },
  workCard: {
    padding: 20,
    borderRadius: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  workHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  priorityTag: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  priorityTagText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  workTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, lineHeight: 24 },
  workDescription: { fontSize: 14, lineHeight: 20, marginBottom: 20, opacity: 0.8 },

  workFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, paddingTop: 16 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 12, fontWeight: '600' },
  statusTag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusTagText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { padding: 40, alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 16 },
});
