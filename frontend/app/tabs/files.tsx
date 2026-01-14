/**
 * Files screen with folders and case details
 */

import { useTheme } from '@/hooks/useTheme';
import { firestoreService } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const FOLDERS = ['W.P', 'Crl.p', 'CRP', 'LowerCourt'];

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

  const renderFolderGrid = () => (
    <View style={styles.gridContainer}>
      {FOLDERS.map((folder) => (
        <TouchableOpacity
          key={folder}
          style={[
            styles.folderCard,
            {
              backgroundColor: selectedFolder === folder ? colors.tint + '20' : colors.card,
              borderColor: selectedFolder === folder ? colors.tint : 'transparent',
              borderWidth: 1,
            }
          ]}
          onPress={() => setSelectedFolder(folder === selectedFolder ? null : folder)}
        >
          <Ionicons
            name={selectedFolder === folder ? "folder-open" : "folder"}
            size={48}
            color={selectedFolder === folder ? colors.tint : "#FCD34D"} // Classic yellow folder color or theme tint
          />
          <Text style={[styles.folderLabel, { color: colors.text }]}>{folder}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Files Explorer</Text>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {renderFolderGrid()}

        {selectedFolder && (
          <View style={styles.fileListContainer}>
            <View style={styles.breadcrumbHeader}>
              <Ionicons name="documents-outline" size={20} color={colors.text} />
              <Text style={[styles.breadcrumbText, { color: colors.text }]}>
                /{selectedFolder}
              </Text>
            </View>

            {loading ? (
              <Text style={{ padding: 20, color: colors.text }}>Loading items...</Text>
            ) : cases.length === 0 ? (
              <View style={styles.emptyState}>
                <Ionicons name="file-tray-outline" size={40} color={colors.icon} />
                <Text style={{ color: colors.icon, marginTop: 8 }}>No files found</Text>
              </View>
            ) : (
              cases.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.fileRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
                  onPress={() => setSelectedCase(item)}
                >
                  <Ionicons name="document-text" size={24} color={colors.tint} style={{ marginRight: 12 }} />
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.fileName, { color: colors.text }]}>{item.id}</Text>
                    <Text style={[styles.fileSubtext, { color: colors.icon }]}>{item.title || item.name}</Text>
                  </View>
                  <Text style={[styles.statusTag, { color: colors.tint }]}>{item.status || 'Unknown'}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.icon} />
                </TouchableOpacity>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <Modal visible={!!selectedCase} animationType="fade" transparent onRequestClose={() => setSelectedCase(null)}>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {selectedCase && (
              <>
                <View style={styles.modalHeader}>
                  <Ionicons name="document" size={32} color={colors.tint} />
                  <Text style={[styles.modalTitle, { color: colors.text }]}>{selectedCase.id}</Text>
                </View>

                <View style={styles.modalBody}>
                  <Text style={{ color: colors.text, fontSize: 16, marginBottom: 8 }}>{selectedCase.title}</Text>
                  <Text style={{ color: colors.icon }}>Status: <Text style={{ color: colors.tint }}>{selectedCase.status}</Text></Text>
                </View>

                <TouchableOpacity style={[styles.closeBtn, { backgroundColor: colors.tint }]} onPress={() => setSelectedCase(null)}>
                  <Text style={{ color: '#fff', fontWeight: '600' }}>Close</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 24, paddingTop: 44 },
  scrollView: { flex: 1 },
  // Grid Styles
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    marginHorizontal: -8, // compensate for padding
    marginBottom: 24,
  },
  folderCard: {
    width: '30%', // roughly 3 columns
    aspectRatio: 1,
    margin: '1.6%',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  folderLabel: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
  // List Styles
  fileListContainer: {
    marginTop: 8,
  },
  breadcrumbHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  breadcrumbText: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderRadius: 8,
  },
  fileName: {
    fontSize: 16,
    fontWeight: '500',
  },
  fileSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  statusTag: {
    fontSize: 12,
    fontWeight: '600',
    marginRight: 8,
  },
  emptyState: {
    alignItems: 'center',
    padding: 32,
    opacity: 0.6,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    padding: 24,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 12,
  },
  modalBody: {
    marginBottom: 24,
  },
  closeBtn: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
});
