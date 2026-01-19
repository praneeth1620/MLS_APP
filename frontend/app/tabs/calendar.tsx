/**
 * Calendar Tab Screen (Month View)
 */

import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  color?: string;
  description?: string;
  type: 'hearing' | 'filing' | 'meeting' | 'other';
}

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const isLargeScreen = width > 768;

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const loadMonthEvents = useCallback(async () => {
    try {
      setLoading(true);
      // Mock data for now as we transition to custom backend
      const dummyEvents: CalendarEvent[] = [
        {
          id: '1',
          title: 'Hearing: Case WP-2023',
          startTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15, 10, 0),
          endTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 15, 12, 0),
          type: 'hearing',
          color: '#DC2626'
        },
        {
          id: '2',
          title: 'Client Meeting: Sharma',
          startTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 18, 14, 0),
          endTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 18, 15, 0),
          type: 'meeting',
          color: '#3B82F6'
        },
        {
          id: '3',
          title: 'Filing Deadline: CRP-01',
          startTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 22, 17, 0),
          endTime: new Date(currentDate.getFullYear(), currentDate.getMonth(), 22, 18, 0),
          type: 'filing',
          color: '#10B981'
        }
      ];
      setEvents(dummyEvents);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    loadMonthEvents();
  }, [loadMonthEvents]);

  const createEvent = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Validation', 'Please enter a title');
      return;
    }
    setCreating(true);
    try {
      const newEv: CalendarEvent = {
        id: Date.now().toString(),
        title: newTitle,
        startTime: new Date(selectedDay.setHours(9, 0)),
        endTime: new Date(selectedDay.setHours(10, 0)),
        type: 'other',
        color: colors.tint,
      };
      setEvents(prev => [...prev, newEv]);
      setShowModal(false);
      setNewTitle('');
    } catch (e) {
      console.error('Create failed', e);
    } finally {
      setCreating(false);
    }
  };

  const changeMonth = (delta: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
  };

  const generateDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDayOfWeek = firstDay.getDay();
    const days = [];

    // Prev month padding
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      days.push({ date: d, isCurrentMonth: false });
    }
    // Current month
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    // Next month padding
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    return days;
  };

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysGrid = generateDays();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Calendar</Text>
          <Text style={[styles.headerSubtitle, { color: colors.icon }]}>Legal dockets and hearings</Text>
        </View>
        <TouchableOpacity style={[styles.todayBtn, { backgroundColor: colors.card, borderColor: colors.border }]} onPress={() => setCurrentDate(new Date())}>
          <Text style={[styles.todayBtnText, { color: colors.text }]}>Today</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => changeMonth(-1)} style={[styles.navBtn, { backgroundColor: colors.card }]}>
          <Ionicons name="chevron-back" size={20} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.monthLabel, { color: colors.text }]}>
          {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </Text>
        <TouchableOpacity onPress={() => changeMonth(1)} style={[styles.navBtn, { backgroundColor: colors.card }]}>
          <Ionicons name="chevron-forward" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.calendarCard}>
        <View style={[styles.weekDaysRow, { borderBottomColor: colors.border }]}>
          {weekDays.map(day => (
            <Text key={day} style={[styles.weekDayText, { color: colors.icon }]}>{day}</Text>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.grid}>
            {daysGrid.map((dayItem, index) => {
              const isToday = dayItem.date.toDateString() === new Date().toDateString();
              const isSelected = dayItem.date.toDateString() === selectedDay.toDateString();
              const dayEvents = events.filter(e => e.startTime.toDateString() === dayItem.date.toDateString());

              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.dayCell,
                    { borderColor: colors.border },
                    !dayItem.isCurrentMonth && { opacity: 0.3 },
                    isSelected && { backgroundColor: colors.tint + '10' }
                  ]}
                  onPress={() => setSelectedDay(dayItem.date)}
                  onLongPress={() => setShowModal(true)}
                >
                  <View style={[
                    styles.dayHeader,
                    isToday && { backgroundColor: colors.tint, borderRadius: 8 }
                  ]}>
                    <Text style={[
                      styles.dayNumber,
                      { color: isToday ? '#FFF' : colors.text },
                      !dayItem.isCurrentMonth && { color: colors.icon }
                    ]}>
                      {dayItem.date.getDate()}
                    </Text>
                  </View>

                  <View style={styles.eventContainer}>
                    {dayEvents.slice(0, 2).map(ev => (
                      <View key={ev.id} style={[styles.eventBar, { backgroundColor: ev.color || colors.tint }]} />
                    ))}
                    {dayEvents.length > 2 && <View style={[styles.moreDot, { backgroundColor: colors.icon }]} />}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      <View style={styles.detailsSection}>
        <View style={styles.detailsHeader}>
          <Text style={[styles.detailsTitle, { color: colors.text }]}>
            {selectedDay.toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}
          </Text>
          <TouchableOpacity style={[styles.addEventBtn, { backgroundColor: colors.tint }]} onPress={() => setShowModal(true)}>
            <Ionicons name="add" size={20} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.eventsList}>
          {events.filter(e => e.startTime.toDateString() === selectedDay.toDateString()).map(ev => (
            <Animated.View key={ev.id} entering={FadeInUp} style={[styles.eventCard, { backgroundColor: colors.card }]}>
              <View style={[styles.typeIndicator, { backgroundColor: ev.color || colors.tint }]} />
              <View style={styles.eventInfo}>
                <Text style={[styles.eventTitle, { color: colors.text }]}>{ev.title}</Text>
                <Text style={[styles.eventTime, { color: colors.icon }]}>
                  {ev.startTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </Animated.View>
          ))}
          {events.filter(e => e.startTime.toDateString() === selectedDay.toDateString()).length === 0 && (
            <Text style={[styles.noEventsText, { color: colors.icon }]}>No events for this day</Text>
          )}
        </ScrollView>
      </View>

      <Modal visible={showModal} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp} style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>New Event</Text>
            <TextInput
              style={[styles.input, { color: colors.text, borderColor: colors.border }]}
              placeholder="What is happening?"
              placeholderTextColor={colors.icon}
              value={newTitle}
              onChangeText={setNewTitle}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.border }]} onPress={() => setShowModal(false)}>
                <Text style={[styles.btnText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.modalBtn, { backgroundColor: colors.tint }]} onPress={createEvent}>
                <Text style={[styles.btnText, { color: '#FFF' }]}>Create</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 15, fontWeight: '500', opacity: 0.7 },
  todayBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 12, borderWidth: 1 },
  todayBtnText: { fontSize: 13, fontWeight: '700' },

  navBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20, marginBottom: 20 },
  navBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  monthLabel: { fontSize: 18, fontWeight: '700', minWidth: 150, textAlign: 'center' },

  calendarCard: { marginHorizontal: 20, backgroundColor: 'transparent', height: 380 },
  weekDaysRow: { flexDirection: 'row', borderBottomWidth: 1, paddingBottom: 10, marginBottom: 5 },
  weekDayText: { flex: 1, textAlign: 'center', fontSize: 12, fontWeight: '700', textTransform: 'uppercase' },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  dayCell: { width: '14.28%', height: 60, padding: 5, borderRightWidth: 0.5, borderBottomWidth: 0.5 },
  dayHeader: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  dayNumber: { fontSize: 13, fontWeight: '700' },
  eventContainer: { flexDirection: 'row', gap: 2, flexWrap: 'wrap' },
  eventBar: { width: 4, height: 4, borderRadius: 2 },
  moreDot: { width: 4, height: 4, borderRadius: 2 },

  detailsSection: { flex: 1, paddingHorizontal: 24, marginTop: 20 },
  detailsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  detailsTitle: { fontSize: 20, fontWeight: '800' },
  addEventBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },

  eventsList: { flex: 1 },
  eventCard: { flexDirection: 'row', padding: 16, borderRadius: 16, marginBottom: 12 },
  typeIndicator: { width: 4, borderRadius: 2, marginRight: 12 },
  eventInfo: { flex: 1 },
  eventTitle: { fontSize: 15, fontWeight: '700' },
  eventTime: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  noEventsText: { textAlign: 'center', marginTop: 40, fontSize: 14, fontWeight: '500', opacity: 0.5 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalContent: { borderRadius: 24, padding: 24 },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 20 },
  input: { height: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16, marginBottom: 20 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  modalBtn: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 12, minWidth: 90, alignItems: 'center' },
  btnText: { fontSize: 14, fontWeight: '700' },
});
