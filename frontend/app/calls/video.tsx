/**
 * Video Call Screen
 */

import { useTheme } from '@/hooks/useTheme';
import { callService } from '@/services/webrtc/callService';
import { signalingService } from '@/services/webrtc/signaling';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// Note: For React Native video, you would use react-native-webrtc or expo-av
// This is a simplified version

export default function VideoCallScreen() {
  const router = useRouter();
  const { userId } = useLocalSearchParams<{ userId?: string }>();
  const { colors } = useTheme();
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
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

  const toggleVideo = () => {
    const enabled = callService.toggleVideo();
    setIsVideoEnabled(enabled);
  };

  return (
    <View style={[styles.container, { backgroundColor: '#000000' }]}>
      {/* Remote Video */}
      <View style={styles.remoteVideoContainer}>
        <View style={styles.placeholder}>
          <Ionicons name="person" size={80} color={colors.tint} />
          <Text style={[styles.status, { color: '#FFFFFF' }]}>
            {isActive ? 'Connected' : 'Connecting...'}
          </Text>
        </View>
        {/* In production, use RTCView from react-native-webrtc here */}
      </View>

      {/* Local Video */}
      {isVideoEnabled && (
        <View style={styles.localVideoContainer}>
          <View style={styles.localVideoPlaceholder}>
            <Ionicons name="videocam" size={24} color="#FFFFFF" />
          </View>
          {/* In production, use RTCView from react-native-webrtc here */}
        </View>
      )}

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: isMuted ? '#EF4444' : 'rgba(255,255,255,0.3)' }]}
          onPress={toggleMute}
        >
          <Ionicons name={isMuted ? 'mic-off' : 'mic'} size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.controlButton, { backgroundColor: !isVideoEnabled ? '#EF4444' : 'rgba(255,255,255,0.3)' }]}
          onPress={toggleVideo}
        >
          <Ionicons name={isVideoEnabled ? 'videocam' : 'videocam-off'} size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.endCallButton, { backgroundColor: '#EF4444' }]}
          onPress={() => {
            endCall();
            router.back();
          }}
        >
          <Ionicons name="call" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  remoteVideoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholder: {
    alignItems: 'center',
  },
  localVideoContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  localVideoPlaceholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  status: {
    fontSize: 16,
    marginTop: 16,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  controlButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  endCallButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

