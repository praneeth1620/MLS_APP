/**
 * Filing Data (table-like) - view for employees, editable for admin
 */

import { useUserContext } from '@/context/UserContext';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, RefreshControl, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function FilingDataScreen() {
  const { colors } = useTheme();
  const { profile } = useUserContext();
  const [rows, setRows] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadRows();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadRows = async () => {
    try {
      setLoading(true);
      const data = await firestoreService.query('filings', [firestoreService.orderBy('createdAt', 'desc')]);
      setRows(data || []);
    } catch (e) {
      console.error('Load filings failed', e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadRows();
    setRefreshing(false);
  };

  const saveRow = async (updated: any) => {
    try {
      await firestoreService.update('filings', updated.id, updated);
      setRows((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
      setEditing(null);
    } catch (e) {
      console.error('Save failed', e);
      Alert.alert('Error', 'Failed to save row');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Filing Data</Text>
      <FlatList
        data={rows}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => (
          <View style={[styles.row, { backgroundColor: colors.card }]}>
            <Text style={{ color: colors.tint, width: 120 }}>{item.employee}</Text>
            <Text style={{ color: colors.text, flex: 1 }}>{item.court}</Text>
            <Text style={{ color: colors.icon, flex: 2 }}>{item.caseTitle}</Text>
            <Text style={{ color: colors.icon, width: 100 }}>{item.date}</Text>
            {profile?.role === 'admin' && (
              <TouchableOpacity onPress={() => setEditing(item)} style={styles.editBtn}>
                <Text style={{ color: '#fff' }}>Edit</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <Modal visible={!!editing} onRequestClose={() => setEditing(null)}>
        <View style={[styles.container, { padding: 16, backgroundColor: colors.background }]}>
          {editing && (
            <>
              <Text style={[styles.title, { color: colors.text }]}>Edit Row</Text>
              <TextInput
                value={editing.employee}
                onChangeText={(t) => setEditing({ ...editing, employee: t })}
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              />
              <TextInput
                value={editing.court}
                onChangeText={(t) => setEditing({ ...editing, court: t })}
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              />
              <TextInput
                value={editing.caseTitle}
                onChangeText={(t) => setEditing({ ...editing, caseTitle: t })}
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              />
              <TextInput
                value={editing.date}
                onChangeText={(t) => setEditing({ ...editing, date: t })}
                style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
              />
              <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.tint }]} onPress={() => saveRow(editing)}>
                <Text style={{ color: '#fff' }}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.saveBtn, { marginTop: 8 }]} onPress={() => setEditing(null)}>
                <Text>Cancel</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 24, paddingHorizontal: 16, paddingTop: 60 },
  row: { flexDirection: 'row', padding: 12, alignItems: 'center', marginBottom: 8 },
  editBtn: { padding: 8, backgroundColor: '#2563EB', borderRadius: 6 },
  input: { padding: 12, borderRadius: 8, marginTop: 12 },
  saveBtn: { padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
});
