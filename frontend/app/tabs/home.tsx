/**
 * Home Tab Screen
 */

import { FadeInView } from '@/components/animated/FadeInView';
import { Card } from '@/components/ui/Card';
import { Loader } from '@/components/ui/Loader';
import { useUserContext } from '@/context/UserContext';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Case, caseApi } from '@/services/api/caseApi';
import { Work, workApi } from '@/services/api/workApi';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useUserContext();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const [recentCases, setRecentCases] = useState<Case[]>([]);
  const [pendingWork, setPendingWork] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [cases, work] = await Promise.all([
        caseApi.getAll().catch(() => []),
        workApi.getAll().catch(() => []),
      ]);
      setRecentCases(cases.slice(0, 5));
      setPendingWork(work.filter((w) => w.status === 'pending' || w.status === 'in_progress').slice(0, 5));
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  if (loading) {
    return <Loader fullScreen message="Loading..." />;
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <FadeInView>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Hello, {profile?.displayName || user?.displayName || 'User'}!
          </Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>
            Here&apos;s what&apos;s happening today
          </Text>
        </FadeInView>
      </View>

      <View style={styles.content}>
        <FadeInView delay={100}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Works</Text>
            <TouchableOpacity onPress={() => router.push('/tabs/cases' as any)}>
              <Text style={[styles.seeAll, { color: colors.tint }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentCases.length > 0 ? (
            recentCases.map((caseItem) => (
              <Card
                key={caseItem.id}
                style={styles.card}
                onPress={() => router.push('/tabs/cases' as any)}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {caseItem.title}
                </Text>
                <Text style={[styles.cardSubtitle, { color: colors.icon }]}>
                  {caseItem.status}
                </Text>
              </Card>
            ))
          ) : (
            <Card style={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: colors.icon }]}>No recent cases</Text>
            </Card>
          )}
        </FadeInView>

        <FadeInView delay={200}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Pending Work</Text>
            <TouchableOpacity onPress={() => router.push('/tabs/work' as any)}>
              <Text style={[styles.seeAll, { color: colors.tint }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {pendingWork.length > 0 ? (
            pendingWork.map((work) => (
              <Card
                key={work.id}
                style={styles.card}
                onPress={() => router.push('/tabs/work' as any)}
              >
                <Text style={[styles.cardTitle, { color: colors.text }]}>
                  {work.title}
                </Text>
                <Text style={[styles.cardSubtitle, { color: colors.icon }]}>
                  {work.status} • {work.priority}
                </Text>
              </Card>
            ))
          ) : (
            <Card style={styles.emptyCard}>
              <Text style={[styles.emptyText, { color: colors.icon }]}>No pending work</Text>
            </Card>
          )}
        </FadeInView>

        <FadeInView delay={300}>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: colors.tint + '20' }]}
              onPress={() => router.push('/chat/create-group')}
            >
              <Ionicons name="people" size={24} color={colors.tint} />
              <Text style={[styles.quickActionText, { color: colors.tint }]}>New Group</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: colors.tint + '20' }]}
              onPress={() => router.push('/tabs/calendar' as any)}
            >
              <Ionicons name="calendar" size={24} color={colors.tint} />
              <Text style={[styles.quickActionText, { color: colors.tint }]}>Calendar</Text>
            </TouchableOpacity>
          </View>
        </FadeInView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  content: {
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '500',
  },
  card: {
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 24,
    marginBottom: 32,
  },
  quickAction: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  quickActionText: {
    marginTop: 8,
    fontSize: 12,
    fontWeight: '500',
  },
});

