/**
 * ChatBubble Component
 */

import { useTheme } from '@/hooks/useTheme';
import React from 'react';
import { StyleSheet, Text, View, ViewStyle } from 'react-native';
import { FadeInView } from '../animated/FadeInView';

interface ChatBubbleProps {
  message: string;
  isOwn: boolean;
  timestamp?: string;
  senderName?: string;
  style?: ViewStyle;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  isOwn,
  timestamp,
  senderName,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <FadeInView style={[styles.container, isOwn ? styles.ownContainer : styles.otherContainer, style].filter(Boolean) as ViewStyle[]}>
      {!isOwn && senderName && (
        <Text style={[styles.senderName, { color: colors.tint }]}>{senderName}</Text>
      )}
      <View
        style={[
          styles.bubble,
          {
            backgroundColor: isOwn ? colors.tint : colors.icon + '20',
            alignSelf: isOwn ? 'flex-end' : 'flex-start',
          },
        ]}
      >
        <Text style={[styles.message, { color: isOwn ? '#FFFFFF' : colors.text }]}>
          {message}
        </Text>
      </View>
      {timestamp && (
        <Text style={[styles.timestamp, { color: colors.icon }]}>{timestamp}</Text>
      )}
    </FadeInView>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 4,
    maxWidth: '75%',
  },
  ownContainer: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
  },
  otherContainer: {
    alignSelf: 'flex-start',
    alignItems: 'flex-start',
  },
  senderName: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
  },
  message: {
    fontSize: 16,
    lineHeight: 20,
  },
  timestamp: {
    fontSize: 11,
    marginTop: 4,
    paddingHorizontal: 4,
  },
});

