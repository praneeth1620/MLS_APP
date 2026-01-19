/**
 * Files screen with folders and case details
 */

import { useTheme } from '@/hooks/useTheme';
import { Case, caseApi } from '@/services/api/caseApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions
} from 'react-native';
import Animated, { FadeIn, FadeInUp, Layout } from 'react-native-reanimated';

const FOLDERS = [
  { name: 'W.P', icon: 'document-text', color: '#4F46E5', label: 'Writ Petition' },
  { name: 'Crl.p', icon: 'shield-half', color: '#DC2626', label: 'Criminal Petition' },
  { name: 'CRP', icon: 'business', color: '#059669', label: 'Civil Revision' },
  { name: 'LowerCourt', icon: 'briefcase', color: '#D97706', label: 'Lower Court' },
];

export default function FilesScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();

  // Responsive grid logic
  const numColumns = width > 1024 ? 4 : width > 768 ? 3 : 2;
  const cardWidth = 100 / numColumns;

  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [selectedCase, setSelectedCase] = useState<Case | null>(null);
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadFolder = useCallback(async (folder: string) => {
    try {
      setLoading(true);
      const data = await caseApi.getAll(folder);
      setCases(data || []);
    } catch (e) {
      console.error('Load folder failed', e);
      // Fallback for demo if API is not working
      setCases([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (selectedFolder) {
      loadFolder(selectedFolder);
    } else {
      setCases([]);
    }
  }, [selectedFolder, loadFolder]);

  const onRefresh = async () => {
    setRefreshing(true);
    if (selectedFolder) await loadFolder(selectedFolder);
    setRefreshing(false);
  };

  const renderFolderGrid = () => (
    <View style={styles.gridContainer}>
      {FOLDERS.map((folder, index) => (
        <Animated.View
          key={folder.name}
          entering={FadeInUp.delay(index * 100)}
          style={[styles.folderWrapper, { width: `${cardWidth}%` }]}
        >
          <TouchableOpacity
            style={[
              styles.folderCard,
              {
                backgroundColor: colors.card,
                borderColor: selectedFolder === folder.name ? folder.color : colors.border,
                borderWidth: selectedFolder === folder.name ? 2 : 1,
              }
            ]}
            onPress={() => setSelectedFolder(folder.name === selectedFolder ? null : folder.name)}
          >
            <View style={[styles.iconContainer, { backgroundColor: folder.color + '15' }]}>
              <Ionicons
                name={selectedFolder === folder.name ? "folder-open" : "folder" as any}
                size={32}
                color={folder.color}
              />
            </View>
            <Text style={[styles.folderLabel, { color: colors.text }]} numberOfLines={1}>{folder.name}</Text>
            <Text style={[styles.folderSublabel, { color: colors.icon }]} numberOfLines={1}>{folder.label}</Text>
          </TouchableOpacity>
        </Animated.View>
      ))}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Case Files</Text>
        <Text style={[styles.subtitle, { color: colors.icon }]}>Explore and manage legal documents</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {renderFolderGrid()}

        {selectedFolder && (
          <Animated.View entering={FadeIn} style={styles.fileListContainer}>
            <View style={styles.breadcrumbHeader}>
              <View style={styles.breadcrumbItem}>
                <Ionicons name="folder-open-outline" size={18} color={FOLDERS.find(f => f.name === selectedFolder)?.color} />
                <Text style={[styles.breadcrumbText, { color: colors.text }]}>
                  {selectedFolder}
                </Text>
              </View>
              <Text style={[styles.fileCount, { color: colors.icon }]}>{cases.length} Items</Text>
            </View>

            {loading ? (
              <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={colors.tint} />
                <Text style={{ marginTop: 12, color: colors.icon }}>Fetching documents...</Text>
              </View>
            ) : cases.length === 0 ? (
              <Animated.View entering={FadeIn} style={styles.emptyState}>
                <View style={[styles.emptyIconCircle, { backgroundColor: colors.card }]}>
                  <Ionicons name="file-tray-outline" size={48} color={colors.icon} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No Files Found</Text>
                <Text style={[styles.emptySubtitle, { color: colors.icon }]}>There are no cases categorized under {selectedFolder} yet.</Text>
              </Animated.View>
            ) : (
              <View style={styles.listWrapper}>
                {cases.map((item, index) => (
                  <Animated.View
                    key={item.id}
                    entering={FadeInUp.delay(index * 50)}
                    layout={Layout.springify()}
                  >
                    <TouchableOpacity
                      style={[styles.fileRow, { backgroundColor: colors.card, borderBottomColor: colors.border }]}
                      onPress={() => setSelectedCase(item)}
                    >
                      <View style={[styles.fileIconBox, { backgroundColor: colors.tint + '10' }]}>
                        <Ionicons name="document-text" size={24} color={colors.tint} />
                      </View>
                      <View style={{ flex: 1, marginLeft: 16 }}>
                        <Text style={[styles.fileName, { color: colors.text }]}>{item.id}</Text>
                        <Text style={[styles.fileSubtext, { color: colors.icon }]} numberOfLines={1}>{item.title}</Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: item.status === 'open' ? '#DEF7EC' : '#E1EFFE' }]}>
                        <Text style={[styles.statusText, { color: item.status === 'open' ? '#03543F' : '#1E429F' }]}>
                          {item.status?.toUpperCase() || 'NEW'}
                        </Text>
                      </View>
                      <Ionicons name="chevron-forward" size={18} color={colors.icon} />
                    </TouchableOpacity>
                  </Animated.View>
                ))}
              </View>
            )}
          </Animated.View>
        )}
      </ScrollView>

      <Modal
        visible={!!selectedCase}
        animationType="slide"
        transparent
        onRequestClose={() => setSelectedCase(null)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp} style={[styles.modalContent, { backgroundColor: colors.card }]}>
            {selectedCase && (
              <>
                <View style={styles.modalHeader}>
                  <View style={[styles.modalIconBox, { backgroundColor: colors.tint + '15' }]}>
                    <Ionicons name="document-text" size={28} color={colors.tint} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.modalTitle, { color: colors.text }]}>{selectedCase.id}</Text>
                    <Text style={[styles.modalSubtitle, { color: colors.icon }]}>{selectedCase.category}</Text>
                  </View>
                  <TouchableOpacity onPress={() => setSelectedCase(null)} style={styles.closeIconButton}>
                    <Ionicons name="close" size={24} color={colors.icon} />
                  </TouchableOpacity>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Case Title</Text>
                  <Text style={[styles.caseDescription, { color: colors.text }]}>{selectedCase.title}</Text>

                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Summary / Content</Text>
                  <View style={[styles.contentBox, { backgroundColor: colors.background }]}>
                    <Text style={[styles.contentText, { color: colors.text }]}>
                      {selectedCase.content || selectedCase.description || 'No detailed content available for this case document.'}
                    </Text>
                  </View>

                  <View style={styles.metaGrid}>
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: colors.icon }]}>Priority</Text>
                      <Text style={[styles.metaValue, { color: selectedCase.priority === 'high' ? '#DC2626' : colors.text }]}>
                        {selectedCase.priority?.toUpperCase() || 'NORMAL'}
                      </Text>
                    </View>
                    <View style={styles.metaItem}>
                      <Text style={[styles.metaLabel, { color: colors.icon }]}>Last Updated</Text>
                      <Text style={[styles.metaValue, { color: colors.text }]}>
                        {new Date(selectedCase.updatedAt).toLocaleDateString()}
                      </Text>
                    </View>
                  </View>
                </ScrollView>

                <View style={styles.modalFooter}>
                  <TouchableOpacity
                    style={[styles.primaryBtn, { backgroundColor: colors.tint }]}
                    onPress={() => setSelectedCase(null)}
                  >
                    <Ionicons name="checkmark-circle-outline" size={18} color="#fff" style={{ marginRight: 8 }} />
                    <Text style={styles.primaryBtnText}>Acknowledge</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
  },
  title: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { fontSize: 15, marginTop: 4, fontWeight: '500' },
  scrollView: { flex: 1 },

  // Grid Styles
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    marginBottom: 20,
  },
  folderWrapper: {
    width: '50%',
    padding: 8,
  },
  folderCard: {
    padding: 16,
    borderRadius: 20,
    alignItems: 'flex-start',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  folderLabel: {
    fontSize: 18,
    fontWeight: '700',
  },
  folderSublabel: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },

  // List Styles
  fileListContainer: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  breadcrumbHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    marginTop: 10,
  },
  breadcrumbItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  breadcrumbText: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
  },
  fileCount: {
    fontSize: 14,
    fontWeight: '600',
  },
  listWrapper: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  fileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 2,
  },
  fileIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: {
    fontSize: 16,
    fontWeight: '700',
  },
  fileSubtext: {
    fontSize: 13,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 10,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '800',
  },

  // States
  loaderContainer: {
    padding: 50,
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 20,
  },
  emptyIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    height: '80%',
    padding: 24,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalIconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  closeIconButton: {
    padding: 8,
  },
  modalScroll: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 10,
    opacity: 0.7,
  },
  caseDescription: {
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: 20,
  },
  divider: {
    height: 1,
    width: '100%',
    marginVertical: 15,
  },
  contentBox: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 24,
  },
  contentText: {
    fontSize: 15,
    lineHeight: 24,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  metaGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  metaItem: {
    flex: 1,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
  },
  metaValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  modalFooter: {
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
  },
  primaryBtn: {
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 10,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
