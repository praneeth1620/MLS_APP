/**
 * Cases Tab Screen
 */

import { useTheme } from '@/hooks/useTheme';
import { Case, caseApi } from '@/services/api/caseApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';

export default function CasesScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'open' | 'in_progress' | 'closed'>('all');

  const loadCases = useCallback(async () => {
    try {
      setError(null);
      const data = await caseApi.getAll();
      setCases(data || []);
    } catch (error: any) {
      console.error('Error loading cases:', error);
      setError(error.message || 'Failed to load cases. Please try again.');
      setCases([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter === 'all' || c.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusStyle = (status: Case['status']) => {
    switch (status) {
      case 'open': return { bg: '#E1EFFE', text: '#1E429F' };
      case 'in_progress': return { bg: '#FEF3C7', text: '#92400E' };
      case 'closed': return { bg: '#DEF7EC', text: '#03543F' };
      default: return { bg: '#F3F4F6', text: '#374151' };
    }
  };

  const renderCase = ({ item, index }: { item: Case, index: number }) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <Animated.View
        entering={FadeInUp.delay(index * 50)}
        layout={Layout.springify()}
        style={[styles.caseCardContainer, isTablet && { width: '48%', marginRight: '2%' }]}
      >
        <TouchableOpacity
          style={[styles.caseCard, { backgroundColor: colors.card, borderLeftColor: statusStyle.text }]}
          activeOpacity={0.7}
        >
          <View style={styles.cardHeader}>
            <Text style={[styles.caseId, { color: colors.icon }]}>{item.id}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status.replace('_', ' ')}</Text>
            </View>
          </View>

          <Text style={[styles.caseTitle, { color: colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>

          <Text style={[styles.caseDescription, { color: colors.icon }]} numberOfLines={2}>
            {item.description}
          </Text>

          <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
            <View style={styles.metaItem}>
              <Ionicons name="flag-outline" size={14} color={colors.icon} />
              <Text style={[styles.metaText, { color: colors.icon }]}>{item.priority}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={colors.icon} />
              <Text style={[styles.metaText, { color: colors.icon }]}>
                {new Date(item.updatedAt).toLocaleDateString()}
              </Text>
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Cases</Text>
          <Text style={[styles.headerSubtitle, { color: colors.icon }]}>Manage your legal portfolio</Text>
        </View>
        <TouchableOpacity style={[styles.addBtn, { backgroundColor: colors.tint }]}>
          <Ionicons name="add" size={24} color="#FFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="search" size={20} color={colors.icon} />
          <TextInput
            placeholder="Search cases..."
            placeholderTextColor={colors.icon}
            style={[styles.searchInput, { color: colors.text }]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={colors.icon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterContainer}>
        {(['all', 'open', 'in_progress', 'closed'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.filterChip,
              { backgroundColor: filter === f ? colors.tint : colors.card },
              filter !== f && { borderWidth: 1, borderColor: colors.border }
            ]}
          >
            <Text style={[styles.filterText, { color: filter === f ? '#FFF' : colors.text }]}>
              {f.charAt(0).toUpperCase() + f.slice(1).replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={filteredCases}
          renderItem={renderCase}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          numColumns={isTablet ? 2 : 1}
          key={isTablet ? 'tablet' : 'phone'}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="briefcase-outline" size={64} color={colors.icon} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>No cases found</Text>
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
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, fontWeight: '500', marginTop: 2 },
  addBtn: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },

  searchContainer: { paddingHorizontal: 20, marginBottom: 16 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchInput: { flex: 1, marginLeft: 10, fontSize: 16, height: '100%' },

  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
  },
  filterText: { fontSize: 13, fontWeight: '700' },

  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  caseCardContainer: { marginBottom: 16 },
  caseCard: {
    padding: 16,
    borderRadius: 20,
    borderLeftWidth: 5,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 10 },
      android: { elevation: 3 },
    }),
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  caseId: { fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  caseTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, lineHeight: 24 },
  caseDescription: { fontSize: 14, lineHeight: 20, marginBottom: 16 },
  cardFooter: { flexDirection: 'row', borderTopWidth: 1, paddingTop: 12, gap: 15 },
  metaItem: { flexDirection: 'row', alignItems: 'center' },
  metaText: { fontSize: 12, fontWeight: '600', marginLeft: 4 },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { padding: 40, alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 16 },
});

