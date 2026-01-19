/**
 * Filing Data Tab Screen
 */

import { useUserContext } from '@/context/UserContext';
import { useTheme } from '@/hooks/useTheme';
import { Filing, filingApi } from '@/services/api/filingApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

export default function FilingDataScreen() {
  const { colors } = useTheme();
  const { profile } = useUserContext();
  const { width } = useWindowDimensions();
  const isTablet = width > 768;

  const [rows, setRows] = useState<Filing[]>([]);
  const [editing, setEditing] = useState<Filing | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const data = await filingApi.getAll();
      setRows(data || []);
    } catch (e) {
      console.error('Load filing data failed', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleUpdate = async () => {
    if (!editing) return;
    try {
      await filingApi.update(editing.id, editing);
      await loadData();
      setEditing(null);
    } catch (e) {
      console.error('Update failed', e);
    }
  };

  const renderItem = ({ item, index }: { item: Filing; index: number }) => (
    <Animated.View
      entering={FadeInUp.delay(index * 100)}
      style={[styles.cardContainer, isTablet && { width: '48%', marginHorizontal: '1%' }]}
    >
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, borderLeftColor: colors.tint }]}
        disabled={profile?.role !== 'admin'}
        onPress={() => setEditing(item)}
      >
        <View style={styles.cardHeader}>
          <View style={[styles.employeeBadge, { backgroundColor: colors.tint + '15' }]}>
            <Ionicons name="person-outline" size={14} color={colors.tint} />
            <Text style={[styles.employeeBadgeText, { color: colors.tint }]}>{item.employee}</Text>
          </View>
          <Text style={[styles.dateText, { color: colors.icon }]}>{item.date}</Text>
        </View>

        <Text style={[styles.caseTitle, { color: colors.text }]} numberOfLines={1}>{item.caseTitle}</Text>
        <Text style={[styles.courtName, { color: colors.icon }]}>{item.court}</Text>

        <View style={styles.cardFooter}>
          <Text style={[styles.idText, { color: colors.icon }]}>Filing ID: {item.id}</Text>
          {profile?.role === 'admin' && (
            <Ionicons name="create-outline" size={18} color={colors.tint} />
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Court Filings</Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>Track and manage all submitted case records</Text>
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.tint} />
        </View>
      ) : (
        <FlatList
          data={rows}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={isTablet ? 2 : 1}
          key={isTablet ? 'tablet' : 'phone'}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="document-text-outline" size={64} color={colors.icon} opacity={0.5} />
              <Text style={[styles.emptyText, { color: colors.icon }]}>No filing records found</Text>
            </View>
          }
        />
      )}

      {/* Edit Modal */}
      <Modal visible={!!editing} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Record</Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.icon }]}>Case Title</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                value={editing?.caseTitle}
                onChangeText={(text) => editing && setEditing({ ...editing, caseTitle: text })}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.icon }]}>Court</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                value={editing?.court}
                onChangeText={(text) => editing && setEditing({ ...editing, court: text })}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.border }]} onPress={() => setEditing(null)}>
                <Text style={[styles.btnText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.tint }]} onPress={handleUpdate}>
                <Text style={[styles.btnText, { color: '#FFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
  employeeBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, gap: 6 },
  employeeBadgeText: { fontSize: 12, fontWeight: '700' },
  dateText: { fontSize: 12, fontWeight: '600' },
  caseTitle: { fontSize: 18, fontWeight: '700', marginBottom: 4 },
  courtName: { fontSize: 14, fontWeight: '500', marginBottom: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  idText: { fontSize: 12, fontWeight: '600', opacity: 0.6 },

  emptyContainer: { padding: 40, alignItems: 'center', marginTop: 60 },
  emptyText: { fontSize: 16, fontWeight: '600', marginTop: 16 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15 },
      android: { elevation: 8 },
    }),
  },
  modalTitle: { fontSize: 24, fontWeight: '800', marginBottom: 20 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  modalBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  btnText: { fontSize: 14, fontWeight: '700' },
});
