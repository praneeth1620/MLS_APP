/**
 * Cases Tab Screen
 */

import { FadeInView } from '@/components/animated/FadeInView';
import { Card } from '@/components/ui/Card';
import { Loader } from '@/components/ui/Loader';
import { useTheme } from '@/hooks/useTheme';
import { Case, caseApi } from '@/services/api/caseApi';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function CasesScreen() {
  const { colors } = useTheme();
  const [cases, setCases] = useState<Case[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadCases();
  }, []);

  const loadCases = async () => {
    try {
      setError(null);
      const data = await caseApi.getAll();
      setCases(data);
    } catch (error: any) {
      console.error('Error loading cases:', error);
      setError(error.message || 'Failed to load cases. Please try again.');
      setCases([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadCases();
    setRefreshing(false);
  };

  const getStatusColor = (status: Case['status']) => {
    switch (status) {
      case 'open':
        return '#3B82F6';
      case 'in_progress':
        return '#F59E0B';
      case 'closed':
        return '#10B981';
      case 'archived':
        return '#6B7280';
      default:
        return colors.icon;
    }
  };

  const renderCase = ({ item }: { item: Case }) => (
    <FadeInView>
      <Card
        style={styles.caseCard}
        onPress={() => {
          // Navigate to case details if needed
        }}
      >
        <View style={styles.caseHeader}>
          <Text style={[styles.caseTitle, { color: colors.text }]} numberOfLines={2}>
            {item.title}
          </Text>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) + '20' },
            ]}
          >
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status}
            </Text>
          </View>
        </View>
        {item.description && (
          <Text style={[styles.caseDescription, { color: colors.icon }]} numberOfLines={2}>
            {item.description}
          </Text>
        )}
        <View style={styles.caseFooter}>
          <Text style={[styles.caseMeta, { color: colors.icon }]}>
            Priority: {item.priority}
          </Text>
          <Text style={[styles.caseMeta, { color: colors.icon }]}>
            {new Date(item.updatedAt).toLocaleDateString()}
          </Text>
        </View>
      </Card>
    </FadeInView>
  );

  if (loading) {
    return <Loader fullScreen message="Loading cases..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.background }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Cases</Text>
        <TouchableOpacity>
          <Ionicons name="add-circle" size={28} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {error && (
        <View style={[styles.errorContainer, { backgroundColor: '#FEE2E2' }]}>
          <Ionicons name="alert-circle" size={20} color="#DC2626" />
          <Text style={[styles.errorText, { color: '#DC2626' }]}>{error}</Text>
          <TouchableOpacity onPress={loadCases}>
            <Text style={[styles.retryText, { color: '#2563EB' }]}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      <FlatList
        data={cases}
        renderItem={renderCase}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.icon }]}>No cases found</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: 60,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
  caseCard: {
    marginBottom: 12,
  },
  caseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  caseTitle: {
    fontSize: 18,
    fontWeight: '600',
    flex: 1,
    marginRight: 8,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  caseDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  caseFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  caseMeta: {
    fontSize: 12,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    gap: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  retryText: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
});

