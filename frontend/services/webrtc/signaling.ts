/**
 * WebRTC signaling service
 */

import { SIGNALING_SERVER_URL } from '@/constants/config';

type SignalingCallback = (data: unknown) => void;

class SignalingService {
  private ws: WebSocket | null = null;
  private callbacks: Map<string, SignalingCallback[]> = new Map();

  connect(userId: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(`${SIGNALING_SERVER_URL}/signaling?userId=${userId}`);

        this.ws.onopen = () => {
          resolve();
        };

        this.ws.onmessage = (event) => {
          const message = JSON.parse(event.data);
          this.handleMessage(message);
        };

        this.ws.onerror = (error) => {
          reject(error);
        };

        this.ws.onclose = () => {
          // Attempt to reconnect after a delay
          setTimeout(() => {
            if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
              this.connect(userId).catch(console.error);
            }
          }, 3000);
        };
      } catch (error) {
        reject(error);
      }
    });
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.callbacks.clear();
  }

  private handleMessage(message: { type: string; data: unknown }): void {
    const callbacks = this.callbacks.get(message.type);
    if (callbacks) {
      callbacks.forEach((callback) => callback(message.data));
    }
  }

  private send(message: { type: string; data: unknown }): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  private on(type: string, callback: SignalingCallback): () => void {
    if (!this.callbacks.has(type)) {
      this.callbacks.set(type, []);
    }
    this.callbacks.get(type)!.push(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.callbacks.get(type);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  async sendOffer(userId: string, offer: RTCSessionDescriptionInit): Promise<void> {
    this.send({
      type: 'offer',
      data: { userId, offer },
    });
  }

  async sendAnswer(userId: string, answer: RTCSessionDescriptionInit): Promise<void> {
    this.send({
      type: 'answer',
      data: { userId, answer },
    });
  }

  async sendIceCandidate(candidate: RTCIceCandidateInit): Promise<void> {
    this.send({
      type: 'ice-candidate',
      data: { candidate },
    });
  }

  onOffer(callback: (offer: RTCSessionDescriptionInit) => void): () => void {
    return this.on('offer', (data: unknown) => {
      const { offer } = data as { offer: RTCSessionDescriptionInit };
      callback(offer);
    });
  }

  onAnswer(callback: (answer: RTCSessionDescriptionInit) => void): () => void {
    return this.on('answer', (data: unknown) => {
      const { answer } = data as { answer: RTCSessionDescriptionInit };
      callback(answer);
    });
  }

  onIceCandidate(callback: (candidate: RTCIceCandidateInit) => void): () => void {
    return this.on('ice-candidate', (data: unknown) => {
      const { candidate } = data as { candidate: RTCIceCandidateInit };
      callback(candidate);
    });
  }

  onCallRequest(callback: (data: { userId: string; offer: RTCSessionDescriptionInit }) => void): () => void {
    return this.on('call-request', (data: unknown) => {
      callback(data as { userId: string; offer: RTCSessionDescriptionInit });
    });
  }
}

export const signalingService = new SignalingService();



