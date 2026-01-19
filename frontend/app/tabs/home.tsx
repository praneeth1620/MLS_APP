/**
 * Home Tab Screen
 */

import { FadeInView } from '@/components/animated/FadeInView';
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
  useWindowDimensions
} from 'react-native';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { profile } = useUserContext();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const maxContentWidth = 900;
  const isLargeScreen = width > maxContentWidth;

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
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
    >
      <View style={[styles.header, isLargeScreen && { alignSelf: 'center', width: '100%', maxWidth: maxContentWidth }]}>
        <FadeInView>
          <Text style={[styles.greeting, { color: colors.text }]}>
            Hello, {profile?.displayName || user?.name || 'Lawyer'}!
          </Text>
          <Text style={[styles.subtitle, { color: colors.icon }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </FadeInView>
      </View>

      <View style={[styles.content, isLargeScreen && { alignSelf: 'center', width: '100%', maxWidth: maxContentWidth }]}>
        {/* Stats Row */}
        <FadeInView delay={100} style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.statNumber, { color: colors.tint }]}>{recentCases.length}</Text>
            <Text style={[styles.statLabel, { color: colors.icon }]}>Active Cases</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.statNumber, { color: '#F59E0B' }]}>{pendingWork.length}</Text>
            <Text style={[styles.statLabel, { color: colors.icon }]}>Pending</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: colors.card }]}>
            <Text style={[styles.statNumber, { color: '#10B981' }]}>12</Text>
            <Text style={[styles.statLabel, { color: colors.icon }]}>Done</Text>
          </View>
        </FadeInView>

        <FadeInView delay={200}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Cases</Text>
            <TouchableOpacity onPress={() => router.push('/tabs/cases' as any)}>
              <Text style={[styles.seeAll, { color: colors.tint }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {recentCases.length > 0 ? (
            recentCases.map((caseItem) => (
              <TouchableOpacity
                key={caseItem.id}
                style={[styles.premiumCard, { backgroundColor: colors.card, borderLeftColor: colors.tint }]}
                onPress={() => router.push('/tabs/cases' as any)}
              >
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{caseItem.title}</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.icon }]}>{caseItem.id} • {caseItem.status}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.icon} />
              </TouchableOpacity>
            ))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.emptyText, { color: colors.icon }]}>No recent cases</Text>
            </View>
          )}
        </FadeInView>

        <FadeInView delay={300}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Upcoming Tasks</Text>
            <TouchableOpacity onPress={() => router.push('/tabs/work' as any)}>
              <Text style={[styles.seeAll, { color: colors.tint }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {pendingWork.length > 0 ? (
            pendingWork.map((work) => (
              <TouchableOpacity
                key={work.id}
                style={[styles.premiumCard, { backgroundColor: colors.card, borderLeftColor: '#F59E0B' }]}
                onPress={() => router.push('/tabs/work' as any)}
              >
                <View style={styles.cardInfo}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{work.title}</Text>
                  <Text style={[styles.cardSubtitle, { color: colors.icon }]}>
                    Due: {work.dueDate ? new Date(work.dueDate).toLocaleDateString() : 'N/A'} • {work.priority}
                  </Text>
                </View>
                <Ionicons name="time-outline" size={20} color="#F59E0B" />
              </TouchableOpacity>
            ))
          ) : (
            <View style={[styles.emptyCard, { backgroundColor: colors.card }]}>
              <Text style={[styles.emptyText, { color: colors.icon }]}>No pending work</Text>
            </View>
          )}
        </FadeInView>

        <FadeInView delay={400} style={styles.quickActionsContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 12 }]}>Quick Actions</Text>
          <View style={styles.quickActions}>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: colors.card }]}
              onPress={() => router.push('/tabs/chatbot' as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: colors.tint + '15' }]}>
                <Ionicons name="sparkles" size={24} color={colors.tint} />
              </View>
              <Text style={[styles.quickActionText, { color: colors.text }]}>AI Assistant</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: colors.card }]}
              onPress={() => router.push('/tabs/calendar' as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#3B82F615' }]}>
                <Ionicons name="calendar-outline" size={24} color="#3B82F6" />
              </View>
              <Text style={[styles.quickActionText, { color: colors.text }]}>Calendar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickAction, { backgroundColor: colors.card }]}
              onPress={() => router.push('/tabs/files' as any)}
            >
              <View style={[styles.actionIcon, { backgroundColor: '#10B98115' }]}>
                <Ionicons name="folder-outline" size={24} color="#10B981" />
              </View>
              <Text style={[styles.quickActionText, { color: colors.text }]}>Files</Text>
            </TouchableOpacity>
          </View>
        </FadeInView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: 80,
    paddingBottom: 20,
  },
  greeting: { fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  subtitle: { fontSize: 16, fontWeight: '500', marginTop: 4, opacity: 0.7 },
  content: { paddingHorizontal: 20, paddingBottom: 40 },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    marginRight: 10,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statNumber: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 4 },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    marginTop: 8,
  },
  sectionTitle: { fontSize: 20, fontWeight: '800', letterSpacing: -0.5 },
  seeAll: { fontSize: 14, fontWeight: '700' },

  premiumCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 2 },
  cardSubtitle: { fontSize: 13, fontWeight: '500' },

  emptyCard: {
    padding: 30,
    alignItems: 'center',
    borderRadius: 16,
    marginBottom: 12,
  },
  emptyText: { fontSize: 14, fontWeight: '500' },

  quickActionsContainer: { marginTop: 12 },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  quickAction: {
    flex: 1,
    marginHorizontal: 5,
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  quickActionText: { fontSize: 12, fontWeight: '700' },
});

