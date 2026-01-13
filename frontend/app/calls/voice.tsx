/**
 * Voice Call Screen
 */

import { useTheme } from '@/hooks/useTheme';
import { callService } from '@/services/webrtc/callService';
import { signalingService } from '@/services/webrtc/signaling';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function VoiceCallScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const { colors } = useTheme();
  const [isMuted, setIsMuted] = useState(false);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (userId) {
      startCall();
    }

    return () => {
      endCall();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const startCall = async () => {
    try {
      await signalingService.connect(userId || '');
      await callService.startCall(userId || '', {
        onRemoteStream: () => {
          setIsActive(true);
        },
        onCallEnded: () => {
          router.back();
        },
        onError: (error) => {
          Alert.alert('Call Error', error.message);
          router.back();
        },
      });
    } catch (error: any) {
      Alert.alert('Call Failed', error.message);
      router.back();
    }
  };

  const endCall = async () => {
    await callService.endCall();
    signalingService.disconnect();
  };

  const toggleMute = () => {
    const muted = callService.toggleMute();
    setIsMuted(!muted);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <View style={[styles.avatarContainer, { backgroundColor: colors.tint + '30' }]}>
          <Ionicons name="person" size={80} color={colors.tint} />
        </View>
        <Text style={[styles.name, { color: colors.text }]}>Voice Call</Text>
        <Text style={[styles.status, { color: colors.icon }]}>
          {isActive ? 'Connected' : 'Connecting...'}
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: isMuted ? '#EF4444' : colors.icon + '30' }]}
          onPress={toggleMute}
        >
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={28} color={isMuted ? '#FFFFFF' : colors.text} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.endCallButton, { backgroundColor: '#EF4444' }]}
          onPress={() => {
            endCall();
            router.back();
          }}
        >
          <Ionicons name="call" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 32,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  status: {
    fontSize: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  endCallButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

