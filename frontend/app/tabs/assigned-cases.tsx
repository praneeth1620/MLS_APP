/**
 * Assigned Cases Screen
 */

import { useUserContext } from '@/context/UserContext';
import { useTheme } from '@/hooks/useTheme';
import { Case, caseApi } from '@/services/api/caseApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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

export default function AssignedCasesScreen() {
  const { colors } = useTheme();
  const { profile } = useUserContext();
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadCases = useCallback(async () => {
    try {
      setLoading(true);
      if (!profile) return;

      let data: Case[];
      if (profile.role === 'admin') {
        data = await caseApi.getAll();
      } else {
        // For staff, get cases they are explicitly assigned to or mentioned in
        data = await caseApi.getByUserId(profile.id);
      }
      setCases(data || []);
    } catch (e) {
      console.error('Load cases failed', e);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    loadCases();
  }, [loadCases]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const getStatusStyle = (status: Case['status']) => {
    switch (status) {
      case 'open': return { bg: '#E1EFFE', text: '#1E429F' };
      case 'in_progress': return { bg: '#FEF3C7', text: '#92400E' };
      case 'closed': return { bg: '#DEF7EC', text: '#03543F' };
      default: return { bg: '#F3F4F6', text: '#374151' };
    }
  };

  const renderItem = ({ item, index }: { item: Case; index: number }) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <Animated.View
        entering={FadeInUp.delay(index * 100)}
        layout={Layout.springify()}
        style={[styles.cardContainer, isTablet && { width: '48%', marginRight: '2%' }]}
      >
        <TouchableOpacity style={[styles.card, { backgroundColor: colors.card, borderLeftColor: colors.tint }]}>
          <View style={styles.cardHeader}>
            <Text style={[styles.caseId, { color: colors.tint }]}>{item.id}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{item.status}</Text>
            </View>
          </View>

          <Text style={[styles.caseTitle, { color: colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>

          <View style={styles.infoRow}>
            <Ionicons name="person-circle-outline" size={16} color={colors.icon} />
            <Text style={[styles.infoText, { color: colors.icon }]}>
              {profile?.role === 'admin' ? `Assigned to: ${item.assignedTo?.join(', ') || 'Unassigned'}` : 'Assigned to You'}
            </Text>
          </View>

          {profile?.role === 'admin' && (
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: colors.tint }]}
              onPress={() => Alert.alert('Action', 'Assigning logic here')}
            >
              <Ionicons name="person-add-outline" size={14} color="#FFF" />
              <Text style={styles.actionBtnText}>Reassign</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Assigned Cases</Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>
          {profile?.role === 'admin' ? 'Review all assignments' : 'Cases assigned to your desk'}
        </Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={cases}
          keyExtractor={(item) => item.id}
          numColumns={isTablet ? 2 : 1}
          key={isTablet ? 'tablet' : 'phone'}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="clipboard-outline" size={64} color={colors.icon} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>No cases assigned</Text>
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
    paddingBottom: 24,
  },
  title: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, fontWeight: '500', marginTop: 4, opacity: 0.7 },

  listContent: { paddingHorizontal: 20, paddingBottom: 40 },
  cardContainer: { marginBottom: 16 },
  card: {
    padding: 20,
    borderRadius: 24,
    borderLeftWidth: 6,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.1, shadowRadius: 12 },
      android: { elevation: 4 },
    }),
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  caseId: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  statusText: { fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  caseTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  infoText: { fontSize: 13, fontWeight: '600' },

  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    gap: 8,
  },
  actionBtnText: { color: '#FFF', fontSize: 13, fontWeight: '700' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyContainer: { padding: 40, alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 16 },
});
