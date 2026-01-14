/**
 * Assigned Cases Screen (Firestore-backed)
 */

import { useUserContext } from '@/context/UserContext';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function AssignedCasesScreen() {
  const { colors } = useTheme();
  const { profile } = useUserContext();
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCases();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile]);

  const loadCases = async () => {
    try {
      setLoading(true);
      if (!profile) return;
      let data;
      if (profile.role === 'admin') {
        data = await firestoreService.query('cases', [firestoreService.orderBy('createdAt', 'desc')]);
      } else {
        data = await firestoreService.query('cases', [firestoreService.where('assignedTo', '==', profile.id), firestoreService.orderBy('createdAt', 'desc')]);
      }
      setCases(data || []);
    } catch (e) {
      console.error('Load cases failed', e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const assignTo = async (caseId: string) => {
    if (!profile || profile.role !== 'admin') {
      Alert.alert('Permission denied', 'Only admin can assign cases');
      return;
    }
    try {
      const employeeId = 'emp01';
      await firestoreService.update('cases', caseId, { assignedTo: employeeId });
      Alert.alert('Assigned', `${caseId} assigned to ${employeeId}`);
      await loadCases();
    } catch (e) {
      console.error('Assign failed', e);
      Alert.alert('Error', 'Failed to assign case');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={{ paddingTop: 60, paddingHorizontal: 16 }}>
        <Text style={[styles.title, { color: colors.text }]}>Assigned Cases</Text>
      </View>
      <FlatList
        data={cases}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.caseId, { color: colors.tint }]}>{item.id}</Text>
            <Text style={[styles.caseTitle, { color: colors.text }]}>{item.title || item.name || 'Untitled'}</Text>
            <Text style={{ color: colors.icon }}>Assigned: {item.assignedTo || 'Unassigned'}</Text>
            <Text style={{ color: colors.icon }}>Status: {item.status || 'Unknown'}</Text>
            {profile?.role === 'admin' && (
              <TouchableOpacity style={styles.assignBtn} onPress={() => assignTo(item.id)}>
                <Text style={{ color: '#fff' }}>Assign</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 24 },
  card: { padding: 12, borderRadius: 8, marginBottom: 12 },
  caseId: { fontWeight: '700' },
  caseTitle: { fontSize: 16, marginTop: 4, marginBottom: 8 },
  assignBtn: { marginTop: 8, backgroundColor: '#2563EB', padding: 8, borderRadius: 6, alignSelf: 'flex-start' },
});
