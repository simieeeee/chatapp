'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { useAuth } from '@/contexts/AuthContext';
import { Message } from '@/types';
import { 
  collection, 
  addDoc, 
  onSnapshot, 
  orderBy, 
  query, 
  serverTimestamp
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { uploadToCloudinary, blobToFile } from '@/lib/cloudinary';
import { toast } from 'react-hot-toast';
import { Send, ImageIcon, Mic, LogOut, Users } from 'lucide-react';

const ChatRoom: React.FC = () => {
  const { user, logout } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Scroll to bottom when new messages arrive
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load messages from Firestore
  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('timestamp', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData: Message[] = [];
      snapshot.forEach((doc) => {
        messagesData.push({ id: doc.id, ...doc.data() } as Message);
      });
      setMessages(messagesData);
    });

    return () => unsubscribe();
  }, []);

  // Send text message
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage,
        senderId: user.uid,
        senderName: user.displayName,
        senderAvatar: user.photoURL,
        timestamp: serverTimestamp(),
        type: 'text',
        readBy: [user.uid],
      });
      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Gửi tin nhắn thất bại!');
    }
  };

  // Upload and send image
  const handleImageUpload = async (file: File) => {
    console.log('handleImageUpload called with file:', file);
    if (!user) {
      console.log('No user found');
      return;
    }
    
    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('File quá lớn! Vui lòng chọn file dưới 10MB');
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error('Vui lòng chọn file ảnh!');
      return;
    }
    
    setLoading(true);
    toast.loading('Đang tải ảnh lên...', { id: 'upload-image' });
    
    try {
      console.log('Starting upload to Cloudinary...');
      const result = await uploadToCloudinary(file, 'image');
      console.log('Upload result:', result);

      console.log('Adding message to Firestore...');
      await addDoc(collection(db, 'messages'), {
        senderId: user.uid,
        senderName: user.displayName,
        senderAvatar: user.photoURL,
        timestamp: serverTimestamp(),
        type: 'image',
        fileUrl: result.url,
        fileName: file.name,
        fileSize: result.bytes,
        readBy: [user.uid],
      });

      toast.success('Ảnh đã được gửi!', { id: 'upload-image' });
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Gửi ảnh thất bại! Vui lòng thử lại.', { id: 'upload-image' });
    } finally {
      setLoading(false);
    }
  };

  // Start/stop voice recording
  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorder?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        const audioChunks: Blob[] = [];

        recorder.ondataavailable = (event) => {
          audioChunks.push(event.data);
        };

        recorder.onstop = async () => {
          const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
          await uploadVoiceMessage(audioBlob);
          stream.getTracks().forEach(track => track.stop());
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsRecording(true);
      } catch (error) {
        console.error('Error starting recording:', error);
        toast.error('Không thể ghi âm!');
      }
    }
  };

  // Upload voice message
  const uploadVoiceMessage = async (audioBlob: Blob) => {
    if (!user) return;

    setLoading(true);
    try {
      const audioFile = blobToFile(audioBlob, `voice_${Date.now()}.wav`);
      const result = await uploadToCloudinary(audioFile, 'raw');

      await addDoc(collection(db, 'messages'), {
        senderId: user.uid,
        senderName: user.displayName,
        senderAvatar: user.photoURL,
        timestamp: serverTimestamp(),
        type: 'voice',
        fileUrl: result.url,
        fileName: 'voice.wav',
        fileSize: result.bytes,
        readBy: [user.uid],
      });

      toast.success('Tin nhắn thoại đã được gửi!');
    } catch (error) {
      console.error('Error uploading voice message:', error);
      toast.error('Gửi tin nhắn thoại thất bại!');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Đăng xuất thành công!');
    } catch (error) {
      toast.error('Đăng xuất thất bại!');
    }
  };

  const formatTime = (timestamp: unknown) => {
    if (!timestamp) return '';
    
    // Handle Firebase Timestamp
    if (timestamp && typeof timestamp === 'object' && 'toDate' in timestamp) {
      const date = (timestamp as { toDate: () => Date }).toDate();
      return date.toLocaleTimeString('vi-VN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
    
    // Handle regular Date or string
    try {
      const date = new Date(timestamp as string | number | Date);
      return date.toLocaleTimeString('vi-VN', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Chat Room</h1>
            <p className="text-sm text-gray-500">Phòng chat chung</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            {user?.photoURL ? (
              <Image
                src={user.photoURL}
                alt={user?.displayName || 'User avatar'}
                width={32}
                height={32}
                className="w-8 h-8 rounded-full"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                <span className="text-gray-600 text-sm">
                  {user?.displayName?.charAt(0) || 'U'}
                </span>
              </div>
            )}
            <span className="text-sm font-medium text-gray-700">{user?.displayName}</span>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${
              message.senderId === user?.uid ? 'flex-row-reverse space-x-reverse' : 'flex-row'
            }`}>
              {message.senderAvatar ? (
                <Image
                  src={message.senderAvatar}
                  alt={message.senderName || 'User avatar'}
                  width={32}
                  height={32}
                  className="w-8 h-8 rounded-full"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-600 text-sm">
                    {message.senderName?.charAt(0) || 'U'}
                  </span>
                </div>
              )}
              <div
                className={`rounded-lg p-3 ${
                  message.senderId === user?.uid
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-900 border border-gray-200'
                }`}
              >
                {message.senderId !== user?.uid && (
                  <p className="text-xs font-medium text-gray-500 mb-1">{message.senderName}</p>
                )}
                
                {message.type === 'text' && <p>{message.text}</p>}
                
                {message.type === 'image' && message.fileUrl && (
                  <div>
                    <Image
                      src={message.fileUrl}
                      alt="Shared image"
                      width={300}
                      height={200}
                      className="rounded-lg max-w-full h-auto"
                    />
                  </div>
                )}
                
                {message.type === 'voice' && (
                  <div className="flex items-center space-x-2">
                    <audio controls className="w-full">
                      <source src={message.fileUrl} type="audio/wav" />
                    </audio>
                  </div>
                )}
                
                <p className="text-xs mt-1 opacity-75">{formatTime(message.timestamp)}</p>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={sendMessage} className="flex items-center space-x-2">
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={(e) => {
              console.log('File input changed:', e.target.files);
              const file = e.target.files?.[0];
              if (file) {
                console.log('File selected:', file.name, file.size, file.type);
                handleImageUpload(file);
              }
            }}
            className="hidden"
          />
          
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              console.log('Image button clicked');
              console.log('File input ref:', fileInputRef.current);
              if (fileInputRef.current) {
                fileInputRef.current.click();
              }
            }}
            disabled={loading}
            className="p-3 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
            title="Gửi ảnh"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          
          <button
            type="button"
            onClick={toggleRecording}
            disabled={loading}
            className={`p-3 rounded-lg transition-colors disabled:opacity-50 ${
              isRecording 
                ? 'text-red-600 bg-red-50 hover:bg-red-100' 
                : 'text-gray-500 hover:text-green-600 hover:bg-green-50'
            }`}
          >
            <Mic className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Nhập tin nhắn..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          
          <button
            type="submit"
            disabled={!newMessage.trim() || loading}
            className="p-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        
        {isRecording && (
          <div className="mt-2 flex items-center justify-center">
            <div className="flex items-center space-x-2 text-red-600">
              <div className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></div>
              <span className="text-sm">Đang ghi âm...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatRoom;
