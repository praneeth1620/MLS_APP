/**
 * MessageInput Component
 */

import { useTheme } from '@/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { MediaPicker } from './MediaPicker';

interface MessageInputProps {
  onSend: (message: string) => void;
  onMediaSelect?: (uri: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({
  onSend,
  onMediaSelect,
  placeholder = 'Type a message...',
  disabled = false,
}) => {
  const { colors } = useTheme();
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSend(message.trim());
      setMessage('');
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background, borderTopColor: colors.icon + '30' }]}>
      <MediaPicker onSelect={onMediaSelect} disabled={disabled}>
        <TouchableOpacity style={styles.iconButton} disabled={disabled}>
          <Ionicons name="attach" size={24} color={colors.tint} />
        </TouchableOpacity>
      </MediaPicker>

      <TextInput
        style={[styles.input, { color: colors.text, backgroundColor: colors.icon + '10' }]}
        placeholder={placeholder}
        placeholderTextColor={colors.icon}
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={5000}
        editable={!disabled}
      />

      <TouchableOpacity
        style={[styles.sendButton, { backgroundColor: message.trim() ? colors.tint : colors.icon }]}
        onPress={handleSend}
        disabled={!message.trim() || disabled}
      >
        <Ionicons name="send" size={20} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
  },
  iconButton: {
    padding: 8,
    marginRight: 8,
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
    fontSize: 16,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
});

