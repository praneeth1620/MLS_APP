/**
 * Calendar Tab Screen
 */

import { CalendarEvent } from '@/components/calendar/EventCard';
import { Loader } from '@/components/ui/Loader';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService, Timestamp } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert, Animated,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

export default function CalendarScreen() {
  const { colors } = useTheme();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [month, setMonth] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDate, setNewDate] = useState(new Date());
  const [durationMinutes, setDurationMinutes] = useState(60);

  useEffect(() => {
    loadMonthEvents();
    // request notification permissions only when not running in Expo Go
    if (Constants.appOwnership !== 'expo') {
      (async () => {
        try {
          const Notifications = await import('expo-notifications');
          if (Notifications && Notifications.requestPermissionsAsync) {
            await Notifications.requestPermissionsAsync();
          }
        } catch (e) {
          // ignore errors (e.g., running in Expo Go where push APIs are unavailable)
        }
      })();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  const loadMonthEvents = async () => {
    try {
      setLoading(true);
      const start = new Date(month.getFullYear(), month.getMonth(), 1);
      const end = new Date(month.getFullYear(), month.getMonth() + 1, 0);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      const data = await firestoreService.query<any>('events', [
        firestoreService.where('startTime', '>=', Timestamp.fromDate(start)),
        firestoreService.where('startTime', '<=', Timestamp.fromDate(end)),
        firestoreService.orderBy('startTime', 'asc'),
      ]);

      // Map Firestore items to CalendarEvent with Date types
      const mapped: CalendarEvent[] = data.map((d: any) => ({
        id: d.id,
        title: d.title,
        description: d.description,
        startTime: d.startTime && typeof d.startTime.toDate === 'function' ? d.startTime.toDate() : new Date(d.startTime),
        endTime: d.endTime && typeof d.endTime.toDate === 'function' ? d.endTime.toDate() : new Date(d.endTime),
        location: d.location,
        attendees: d.attendees || [],
        color: d.color,
      }));
      setEvents(mapped);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadMonthEvents();
    setRefreshing(false);
  };

  const startOfWeekDay = (d: Date) => {
    const day = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const jsDay = day.getDay(); // 0 sun - 6 sat
    const diff = (jsDay + 6) % 7; // shift so monday=0
    day.setDate(day.getDate() - diff);
    return day;
  };

  const getWeekDays = (d: Date) => {
    const start = startOfWeekDay(d);
    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const dd = new Date(start);
      dd.setDate(start.getDate() + i);
      days.push(dd);
    }
    return days;
  };

  const scheduleNotificationsForEvent = async (title: string, start: Date) => {
    try {
      // Only schedule notifications on development build / standalone apps (not Expo Go)
      if (Constants.appOwnership === 'expo') return;

      const Notifications = await import('expo-notifications');
      if (!Notifications || !Notifications.scheduleNotificationAsync) return;

      const sixHoursBefore = new Date(start.getTime() - 6 * 60 * 60 * 1000);
      const thirtyMinBefore = new Date(start.getTime() - 30 * 60 * 1000);
      if (sixHoursBefore > new Date()) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Upcoming Event', body: `${title} in 6 hours` },
          trigger: sixHoursBefore,
        } as any);
      }
      if (thirtyMinBefore > new Date()) {
        await Notifications.scheduleNotificationAsync({
          content: { title: 'Reminder', body: `${title} in 30 minutes` },
          trigger: thirtyMinBefore,
        } as any);
      }
    } catch (e) {
      console.warn('Notification schedule failed', e);
    }
  };

  const [creating, setCreating] = useState(false);

  const createEvent = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Validation', 'Please enter a title for the event');
      return;
    }
    setCreating(true);
    try {
      const id = Date.now().toString();
      const start = newDate;
      const end = new Date(start.getTime() + durationMinutes * 60000);
      await firestoreService.create('events', id, {
        title: newTitle,
        description: '',
        startTime: Timestamp.fromDate(start),
        endTime: Timestamp.fromDate(end),
        createdAt: Timestamp.fromDate(new Date()),
      });

      await scheduleNotificationsForEvent(newTitle, start);
      setShowModal(false);
      setNewTitle('');
      await loadMonthEvents();
    } catch (e) {
      console.error('Create event failed', e);
      Alert.alert('Error', 'Failed to create event. Please check your connection.');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <Loader fullScreen message="Loading calendar..." />;
  }

  const days = getWeekDays(month);
  const startHour = 7;
  const endHour = 20;
  const hourHeight = 60; // px per hour
  const contentHeight = (endHour - startHour) * hourHeight;
  const scrollRef = useRef<ScrollView | null>(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
  }, [events]);

  const openEvent = (ev: CalendarEvent) => {
    setShowModal(true);
    setNewTitle(ev.title);
    setNewDate(ev.startTime);
    setDurationMinutes(Math.max(30, Math.round((ev.endTime.getTime() - ev.startTime.getTime()) / 60000)));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}> 
      <View style={[styles.header, { backgroundColor: colors.background }]}> 
        <Text style={[styles.headerTitle, { color: colors.text }]}>Calendar — Week View</Text>
        <TouchableOpacity onPress={() => setShowModal(true)}>
          <Ionicons name="add-circle" size={28} color={colors.tint} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekNav}>
        <TouchableOpacity onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth(), month.getDate() - 7))}>
          <Ionicons name="chevron-back" size={20} color={colors.tint} />
        </TouchableOpacity>
        <Text style={{ color: colors.text }}>{days[0].toLocaleDateString()} - {days[6].toLocaleDateString()}</Text>
        <TouchableOpacity onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth(), month.getDate() + 7))}>
          <Ionicons name="chevron-forward" size={20} color={colors.tint} />
        </TouchableOpacity>
      </View>

      <View style={styles.weekContainer}>
        <View style={styles.timeColumn}>
          {Array.from({ length: endHour - startHour }).map((_, i) => (
            <View key={i} style={[styles.timeRow, { height: hourHeight }]}> 
              <Text style={{ color: colors.icon }}>{startHour + i}:00</Text>
            </View>
          ))}
        </View>

        <ScrollView ref={scrollRef} style={styles.daysScroll} contentContainerStyle={{ height: contentHeight }}>
          <View style={styles.daysRow}>
            {days.map((day, col) => (
              <View key={col} style={styles.dayColumn}>
                <View style={styles.dayHeader}><Text style={{ color: colors.text }}>{day.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</Text></View>
                <View style={{ flex: 1 }}>
                  <View style={{ height: contentHeight }}>
                    {events.filter((e) => e.startTime.toDateString() === day.toDateString()).map((ev) => {
                      const evStart = ev.startTime;
                      const evEnd = ev.endTime;
                      const top = ((evStart.getHours() + evStart.getMinutes() / 60) - startHour) * hourHeight;
                      const height = ((evEnd.getTime() - evStart.getTime()) / (1000 * 60 * 60)) * hourHeight;
                      return (
                        <Animated.View key={ev.id} style={[styles.event, { top, height, backgroundColor: ev.color || colors.tint, opacity: fadeAnim }] as any}>
                          <TouchableOpacity style={{ flex: 1 }} onPress={() => openEvent(ev)}>
                            <Text style={{ color: '#fff', fontWeight: '700' }}>{ev.title}</Text>
                            <Text style={{ color: '#fff', fontSize: 12 }}>{ev.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                          </TouchableOpacity>
                        </Animated.View>
                      );
                    })}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>

      <Modal visible={showModal} animationType="slide" onRequestClose={() => setShowModal(false)}>
        <View style={[styles.modalContainer, { backgroundColor: colors.background }]}> 
          <Text style={[styles.modalTitle, { color: colors.text }]}>Create Event</Text>
          <TextInput placeholder="Title" value={newTitle} onChangeText={setNewTitle} style={[styles.input, { backgroundColor: colors.card, color: colors.text }]} />
          <TouchableOpacity onPress={() => setNewDate(selectedDate)} style={[styles.input, { padding: 12 }]}> 
            <Text style={{ color: colors.text }}>{newDate.toLocaleString()}</Text>
          </TouchableOpacity>
          <TextInput placeholder="Duration (minutes)" value={String(durationMinutes)} onChangeText={(t) => setDurationMinutes(Number(t) || 60)} style={[styles.input, { backgroundColor: colors.card, color: colors.text }]} keyboardType="numeric" />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.tint }]} onPress={createEvent} disabled={creating}>
              <Text style={{ color: '#fff' }}>{creating ? 'Saving...' : 'Save'}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={() => setShowModal(false)} disabled={creating}><Text>Cancel</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>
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
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  weekNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  weekContainer: {
    flexDirection: 'row',
    flex: 1,
  },
  timeColumn: {
    width: 64,
    paddingTop: 8,
    paddingHorizontal: 8,
  },
  timeRow: {
    justifyContent: 'flex-start',
  },
  daysScroll: {
    flex: 1,
  },
  daysRow: {
    flexDirection: 'row',
    width: '100%',
  },
  dayColumn: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: '#E5E7EB',
  },
  dayHeader: {
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  event: {
    position: 'absolute',
    left: 6,
    right: 6,
    borderRadius: 6,
    padding: 6,
    overflow: 'hidden',
  },
  listContent: {
    padding: 16,
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
  },
  weekHeader: {
    flexDirection: 'row',
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    padding: 8,
  },
  modalContainer: {
    flex: 1,
    padding: 24,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 12 },
  input: { padding: 12, borderRadius: 8, marginTop: 12 },
  saveBtn: { padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
});

