import { Timestamp } from 'firebase/firestore';

export interface User {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  isOnline: boolean;
  lastSeen: Timestamp | unknown;
}

export interface Message {
  id: string;
  text?: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  timestamp: Timestamp;
  type: 'text' | 'image' | 'voice';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  duration?: number; // for voice messages in seconds
  readBy: string[]; // array of user IDs who read the message
}

export interface ChatRoom {
  id: string;
  name: string;
  description?: string;
  participants: string[];
  lastMessage?: Message;
  lastActivity: Timestamp;
  createdBy: string;
  isPrivate: boolean;
}

export interface TypingIndicator {
  userId: string;
  userName: string;
  roomId: string;
  timestamp: Timestamp;
}
