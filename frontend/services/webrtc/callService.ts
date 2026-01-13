/**
 * WebRTC call service
 */

import { signalingService } from './signaling';

export interface CallConfig {
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  onRemoteStream?: (stream: MediaStream) => void;
  onCallEnded?: () => void;
  onError?: (error: Error) => void;
}

class CallService {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private callConfig: CallConfig | null = null;
  private isCallActive = false;

  private createPeerConnection(): RTCPeerConnection {
    const configuration: RTCConfiguration = {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    };

    const pc = new RTCPeerConnection(configuration);

    // Handle remote stream
    pc.ontrack = (event) => {
      if (event.streams[0] && this.callConfig?.onRemoteStream) {
        this.remoteStream = event.streams[0];
        this.callConfig.onRemoteStream(event.streams[0]);
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate) {
        signalingService.sendIceCandidate(event.candidate);
      }
    };

    // Handle connection state changes
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
        this.endCall();
      }
    };

    return pc;
  }

  async startCall(userId: string, config: CallConfig): Promise<void> {
    try {
      this.callConfig = config;
      this.peerConnection = this.createPeerConnection();

      // Get user media
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: config.localStream?.getVideoTracks().length ? { facingMode: 'user' } : false,
        audio: true,
      });

      // Add tracks to peer connection
      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });

      // Create offer
      const offer = await this.peerConnection.createOffer();
      await this.peerConnection.setLocalDescription(offer);

      // Send offer via signaling
      await signalingService.sendOffer(userId, offer);

      // Listen for answer
      signalingService.onAnswer(async (answer) => {
        if (this.peerConnection) {
          await this.peerConnection.setRemoteDescription(answer);
        }
      });

      // Listen for ICE candidates
      signalingService.onIceCandidate(async (candidate) => {
        if (this.peerConnection && candidate) {
          await this.peerConnection.addIceCandidate(candidate);
        }
      });

      this.isCallActive = true;
    } catch (error) {
      this.callConfig?.onError?.(error as Error);
      throw error;
    }
  }

  async answerCall(userId: string, offer: RTCSessionDescriptionInit, config: CallConfig): Promise<void> {
    try {
      this.callConfig = config;
      this.peerConnection = this.createPeerConnection();

      // Get user media
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: config.localStream?.getVideoTracks().length ? { facingMode: 'user' } : false,
        audio: true,
      });

      // Add tracks to peer connection
      this.localStream.getTracks().forEach((track) => {
        this.peerConnection?.addTrack(track, this.localStream!);
      });

      // Set remote description
      await this.peerConnection.setRemoteDescription(offer);

      // Create answer
      const answer = await this.peerConnection.createAnswer();
      await this.peerConnection.setLocalDescription(answer);

      // Send answer via signaling
      await signalingService.sendAnswer(userId, answer);

      // Listen for ICE candidates
      signalingService.onIceCandidate(async (candidate) => {
        if (this.peerConnection && candidate) {
          await this.peerConnection.addIceCandidate(candidate);
        }
      });

      this.isCallActive = true;
    } catch (error) {
      this.callConfig?.onError?.(error as Error);
      throw error;
    }
  }

  async endCall(): Promise<void> {
    if (this.localStream) {
      this.localStream.getTracks().forEach((track) => track.stop());
      this.localStream = null;
    }

    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
    this.isCallActive = false;
    this.callConfig?.onCallEnded?.();
    this.callConfig = null;
  }

  toggleMute(): boolean {
    if (this.localStream) {
      const audioTrack = this.localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        return audioTrack.enabled;
      }
    }
    return false;
  }

  toggleVideo(): boolean {
    if (this.localStream) {
      const videoTrack = this.localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        return videoTrack.enabled;
      }
    }
    return false;
  }

  getLocalStream(): MediaStream | null {
    return this.localStream;
  }

  getRemoteStream(): MediaStream | null {
    return this.remoteStream;
  }

  isActive(): boolean {
    return this.isCallActive;
  }
}

export const callService = new CallService();



