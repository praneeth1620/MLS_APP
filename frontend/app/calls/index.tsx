/**
 * Calls list - show employees and allow call if enrolled
 */

import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function CallsList() {
  const { colors } = useTheme();
  const router = useRouter();
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const data = await firestoreService.query('users', [firestoreService.orderBy('displayName', 'asc')]);
      // Filter to employees (exclude clients)
      const list = (data || []).filter((u: any) => u.role && u.role !== 'client');
      setEmployees(list);
    } catch (e) {
      console.error('Load employees failed', e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEmployees();
    setRefreshing(false);
  };

  const startCall = (emp: any, type: 'video' | 'voice') => {
    if (!emp.enrolled) {
      Alert.alert('Not enrolled', `${emp.displayName || emp.name} is not enrolled for calls`);
      return;
    }
    router.push(`/calls/${type}?userId=${emp.id}` as any);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Employees</Text>
      <FlatList
        data={employees}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.text, fontWeight: '600' }}>{item.displayName || item.name}</Text>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => startCall(item, 'voice')} style={styles.callBtn}>
                <Text style={{ color: '#fff' }}>Audio</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => startCall(item, 'video')} style={styles.callBtn}>
                <Text style={{ color: '#fff' }}>Video</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  row: { padding: 12, borderRadius: 8, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  callBtn: { backgroundColor: '#2563EB', padding: 8, borderRadius: 6, marginLeft: 8 },
});
