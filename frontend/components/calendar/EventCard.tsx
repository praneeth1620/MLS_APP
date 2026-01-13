/**
 * EventCard Component
 */

import { useTheme } from '@/hooks/useTheme';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { FadeInView } from '../animated/FadeInView';
import { Card } from '../ui/Card';

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: Date;
  endTime: Date;
  location?: string;
  attendees?: string[];
  color?: string;
}

interface EventCardProps {
  event: CalendarEvent;
  onPress?: () => void;
  style?: ViewStyle;
}

export const EventCard: React.FC<EventCardProps> = ({ event, onPress, style }) => {
  const { colors } = useTheme();

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const cardStyle = event.color
    ? { ...styles.card, borderLeftWidth: 4, borderLeftColor: event.color }
    : styles.card;

  return (
    <FadeInView style={style}>
      <Card
        variant="elevated"
        padding="medium"
        onPress={onPress}
        style={cardStyle}
      >
        <View style={styles.header}>
          <View style={styles.timeContainer}>
            <Text style={[styles.time, { color: colors.tint }]}>
              {formatTime(event.startTime)} - {formatTime(event.endTime)}
            </Text>
            <Text style={[styles.date, { color: colors.icon }]}>
              {formatDate(event.startTime)}
            </Text>
          </View>
        </View>

        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {event.title}
        </Text>

        {event.description && (
          <Text style={[styles.description, { color: colors.icon }]} numberOfLines={2}>
            {event.description}
          </Text>
        )}

        {event.location && (
          <View style={styles.meta}>
            <Text style={[styles.metaText, { color: colors.icon }]}>📍 {event.location}</Text>
          </View>
        )}

        {event.attendees && event.attendees.length > 0 && (
          <View style={styles.meta}>
            <Text style={[styles.metaText, { color: colors.icon }]}>
              👥 {event.attendees.length} attendee{event.attendees.length > 1 ? 's' : ''}
            </Text>
          </View>
        )}
      </Card>
    </FadeInView>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  timeContainer: {
    flex: 1,
  },
  time: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  date: {
    fontSize: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  description: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  meta: {
    marginTop: 4,
  },
  metaText: {
    fontSize: 12,
  },
});

