/**
 * Calendar Tab Screen (Month View)
 */

import { Loader } from '@/components/ui/Loader';
import { useTheme } from '@/hooks/useTheme';
import { firestoreService, Timestamp } from '@/services/firebase/firestore';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View
} from 'react-native';

interface CalendarEvent {
  id: string;
  title: string;
  startTime: Date;
  endTime: Date;
  color?: string;
  description?: string;
}

export default function CalendarScreen() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const cellWidth = width / 7;

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date>(new Date());
  const [newTitle, setNewTitle] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadMonthEvents();
  }, [currentDate]);

  const loadMonthEvents = async () => {
    try {
      setLoading(true);
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 0);
      start.setHours(0, 0, 0, 0);
      end.setHours(23, 59, 59, 999);

      const data = await firestoreService.query<any>('events', [
        firestoreService.where('startTime', '>=', Timestamp.fromDate(start)),
        firestoreService.where('startTime', '<=', Timestamp.fromDate(end)),
        firestoreService.orderBy('startTime', 'asc'),
      ]);

      const mapped: CalendarEvent[] = data.map((d: any) => ({
        id: d.id,
        title: d.title,
        startTime: d.startTime && typeof d.startTime.toDate === 'function' ? d.startTime.toDate() : new Date(d.startTime),
        endTime: d.endTime && typeof d.endTime.toDate === 'function' ? d.endTime.toDate() : new Date(d.endTime),
        color: d.color,
        description: d.description,
      }));
      setEvents(mapped);
    } catch (error) {
      console.error('Error loading events:', error);
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async () => {
    if (!newTitle.trim()) {
      Alert.alert('Validation', 'Please enter a title');
      return;
    }
    setCreating(true);
    try {
      const id = Date.now().toString();
      // Default to 9:00 AM on selected day
      const start = new Date(selectedDay);
      start.setHours(9, 0, 0, 0);
      const end = new Date(start);
      end.setHours(10, 0, 0, 0);

      await firestoreService.create('events', id, {
        title: newTitle,
        startTime: Timestamp.fromDate(start),
        endTime: Timestamp.fromDate(end),
        createdAt: Timestamp.fromDate(new Date()),
        color: colors.tint,
      });

      setShowModal(false);
      setNewTitle('');
      await loadMonthEvents();
    } catch (e) {
      console.error('Create failed', e);
      Alert.alert('Error', 'Failed to create event');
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

    // Days from prev month to fill row
    const startDayOfWeek = firstDay.getDay(); // 0 = Sun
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

    // Next month padding to fill 6 rows (42 cells max)
    const totalCells = 42;
    const remaining = totalCells - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }

    return days;
  };

  const handleDayPress = (date: Date) => {
    setSelectedDay(date);
    setShowModal(true);
  };

  const daysGrid = generateDays();
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  if (loading && events.length === 0) {
    return <Loader fullScreen message="Loading calendar..." />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Calendar</Text>
        <TouchableOpacity onPress={() => handleDayPress(currentDate)}>
          <Ionicons name="add-circle" size={32} color={colors.tint} />
        </TouchableOpacity>
      </View>

      {/* Month Navigation */}
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.navBtn}>
          <Ionicons name="chevron-back" size={24} color={colors.text} />
        </TouchableOpacity>

        <Text style={[styles.monthLabel, { color: colors.text }]}>
          {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
        </Text>

        <TouchableOpacity onPress={() => changeMonth(1)} style={styles.navBtn}>
          <Ionicons name="chevron-forward" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {/* Week Header */}
      <View style={styles.weekHeader}>
        {weekDays.map(day => (
          <Text key={day} style={[styles.weekDayText, { color: colors.icon }]}>{day}</Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <ScrollView contentContainerStyle={styles.grid}>
        <View style={styles.gridRow}>
          {daysGrid.map((dayItem, index) => {
            const isToday = dayItem.date.toDateString() === new Date().toDateString();
            const dayEvents = events.filter(e => e.startTime.toDateString() === dayItem.date.toDateString());

            return (
              <TouchableOpacity
                key={index}
                style={[
                  styles.dayCell,
                  {
                    width: '14.28%',
                    height: 100,
                    borderColor: colors.border
                  },
                  !dayItem.isCurrentMonth && { opacity: 0.3, backgroundColor: 'rgba(0,0,0,0.02)' }
                ]}
                onPress={() => handleDayPress(dayItem.date)}
              >
                <View style={[styles.dayNumberContainer, isToday && { backgroundColor: colors.tint }]}>
                  <Text style={[styles.dayNumber, { color: isToday ? '#fff' : colors.text }]}>
                    {dayItem.date.getDate()}
                  </Text>
                </View>

                {dayEvents.slice(0, 3).map((ev, i) => (
                  <View key={ev.id} style={[styles.eventDot, { backgroundColor: ev.color || colors.tint }]}>
                    <Text style={styles.eventText} numberOfLines={1}>{ev.title}</Text>
                  </View>
                ))}
                {dayEvents.length > 3 && (
                  <Text style={{ fontSize: 10, color: colors.icon, marginLeft: 2 }}>+{dayEvents.length - 3} more</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      {/* Create Event Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                New Event
              </Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={colors.icon} />
              </TouchableOpacity>
            </View>

            <Text style={{ color: colors.icon, marginBottom: 12 }}>
              Date: {selectedDay.toDateString()}
            </Text>

            <TextInput
              style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Event Title"
              placeholderTextColor={colors.icon}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />

            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.tint }]}
              onPress={createEvent}
              disabled={creating}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                {creating ? 'Creating...' : 'Create Event'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    padding: 16,
    paddingTop: 60,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  navBtn: { padding: 8 },
  monthLabel: { fontSize: 18, fontWeight: '600' },
  weekHeader: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  weekDayText: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '500',
    fontSize: 12,
    textTransform: 'uppercase',
  },
  grid: { flexGrow: 1 },
  gridRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    borderRightWidth: 1,
    borderBottomWidth: 1,
    padding: 4,
  },
  dayNumberContainer: {
    alignSelf: 'flex-start',
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dayNumber: {
    fontSize: 12,
    fontWeight: '600',
  },
  eventDot: {
    borderRadius: 4,
    marginBottom: 2,
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  eventText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 24,
  },
  saveBtn: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
});

