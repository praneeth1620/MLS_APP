/**
 * Files screen with folders and case details
 */

import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import React, { useEffect, useState } from 'react';
import { FlatList, Modal, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FOLDERS = ['W.P', 'Crl.p', 'CRP', 'LowerCourt'];

const DUMMY_CASES = {
  'W.P': [{ id: 'WP-01', title: 'WP - Land dispute', status: 'Open' }],
  'Crl.p': [{ id: 'CRL-01', title: 'Criminal - Theft', status: 'Closed' }],
  CRP: [{ id: 'CRP-01', title: 'CRP - Review', status: 'In Progress' }],
  LowerCourt: [{ id: 'LC-01', title: 'Lower Court - Civil', status: 'Open' }],
};

export default function FilesScreen() {
  const { colors } = useTheme();
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<any | null>(null);
  const [cases, setCases] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (selectedFolder) loadFolder(selectedFolder);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedFolder]);

  const loadFolder = async (folder: string) => {
    try {
      setLoading(true);
      const data = await firestoreService.query('cases', [firestoreService.where('category', '==', folder), firestoreService.orderBy('createdAt', 'desc')]);
      setCases(data || []);
    } catch (e) {
      console.error('Load folder failed', e);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    if (selectedFolder) await loadFolder(selectedFolder);
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Files</Text>

      <FlatList
        data={FOLDERS}
        horizontal
        keyExtractor={(i) => i}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.folder, { backgroundColor: selectedFolder === item ? colors.tint : colors.card }]}
            onPress={() => setSelectedFolder(item)}
          >
            <Text style={{ color: colors.text }}>{item}</Text>
          </TouchableOpacity>
        )}
      />

      {selectedFolder && (
        <View style={{ marginTop: 12 }}>
          <Text style={{ color: colors.icon, marginBottom: 8 }}>Cases in {selectedFolder}</Text>
          <FlatList
            data={cases}
            keyExtractor={(i) => i.id}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            renderItem={({ item }) => (
              <TouchableOpacity style={[styles.caseItem, { backgroundColor: colors.card }]} onPress={() => setSelectedCase(item)}>
                <Text style={{ color: colors.text, fontWeight: '600' }}>{item.id}</Text>
                <Text style={{ color: colors.icon }}>{item.title || item.name}</Text>
                <Text style={{ color: colors.tint }}>{item.status || 'Unknown'}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      <Modal visible={!!selectedCase} animationType="slide" onRequestClose={() => setSelectedCase(null)}>
        <View style={[styles.container, { padding: 24, backgroundColor: colors.background }]}>
          {selectedCase && (
            <>
              <Text style={[styles.title, { color: colors.text }]}>{selectedCase.id}</Text>
              <Text style={{ color: colors.icon, marginTop: 8 }}>{selectedCase.title}</Text>
              <Text style={{ color: colors.tint, marginTop: 8 }}>Status: {selectedCase.status}</Text>
              <TouchableOpacity style={[styles.closeBtn, { backgroundColor: colors.tint }]} onPress={() => setSelectedCase(null)}>
                <Text style={{ color: '#fff' }}>Close</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '700' },
  folder: { padding: 12, borderRadius: 8, marginRight: 12, minWidth: 100, alignItems: 'center' },
  caseItem: { padding: 12, borderRadius: 8, marginBottom: 8 },
  closeBtn: { marginTop: 24, padding: 12, borderRadius: 8, alignItems: 'center' },
});
