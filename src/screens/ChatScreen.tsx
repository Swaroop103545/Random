import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  Easing,
} from 'react-native';
import {
  collection,
  addDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  doc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/firebase';
import { useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather } from '@expo/vector-icons';
import { format, isToday, isYesterday } from 'date-fns';
import { Audio } from 'expo-av';
import * as Haptics from 'expo-haptics';

// --- TYPING ANIMATION COMPONENT ---
const TypingIndicator = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, { toValue: -5, duration: 400, useNativeDriver: true, easing: Easing.ease }),
          Animated.timing(dot, { toValue: 0, duration: 400, useNativeDriver: true, easing: Easing.ease }),
        ])
      ).start();
    };
    animate(dot1, 0);
    animate(dot2, 200);
    animate(dot3, 400);
  }, []);

  return (
    <View style={styles.typingContainer}>
      <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot1 }] }]} />
      <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot2 }] }]} />
      <Animated.View style={[styles.typingDot, { transform: [{ translateY: dot3 }] }]} />
    </View>
  );
};

const ChatScreen = ({ route, navigation }: any) => {
  const { chatId, user } = route.params;
  const currentUser = useSelector((s: any) => s.auth.user);

  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const prevMessagesRef = useRef<any[]>([]);

  const chatRef = doc(db, 'chats', chatId);

  // Helper to format date headers
  const getDateLabel = (date: Date) => {
    if (isToday(date)) return 'Today';
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'MMMM d, yyyy');
  };

  // --- SOUND LOGIC ---
  const playReadSound = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('../assets/sounds/read.mp3') 
      );
      await sound.playAsync();
      // Unload sound from memory once finished
      sound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) sound.unloadAsync();
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch (e) {
      console.log("Sound/Haptic error:", e);
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'messages', chatId, 'items'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

      // Detect if a message was just read by the other person
      const wasJustRead = data.some(newMsg => {
        const oldMsg = prevMessagesRef.current.find(m => m.id === newMsg.id);
        return (
          newMsg.senderId === currentUser.uid &&
          (!oldMsg || oldMsg.seenBy?.length === 0) &&
          newMsg.seenBy?.length > 0
        );
      });

      if (wasJustRead) playReadSound();

      setMessages(data);
      prevMessagesRef.current = data;

      // Handle Read Receipts (Me reading their messages)
      const batch = writeBatch(db);
      let needsCommit = false;
      data.forEach((m) => {
        if (m.senderId !== currentUser.uid && !m.seenBy?.includes(currentUser.uid)) {
          batch.update(doc(db, 'messages', chatId, 'items', m.id), {
            seenBy: [...(m.seenBy || []), currentUser.uid],
            deliveredTo: [...(m.deliveredTo || []), currentUser.uid],
          });
          needsCommit = true;
        }
      });
      if (needsCommit) batch.commit();
    });
    return unsub;
  }, [chatId]);

  // Handle Typing Status
  useEffect(() => {
    const unsub = onSnapshot(chatRef, (snap) => {
      const typing = snap.data()?.typing || {};
      const isTyping = Object.entries(typing).some(
        ([uid, val]) => uid !== currentUser.uid && val === true
      );
      setOtherTyping(isTyping);
    });
    return unsub;
  }, []);

  const handleTextChange = (val: string) => {
    setText(val);
    updateDoc(chatRef, { [`typing.${currentUser.uid}`]: true });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      updateDoc(chatRef, { [`typing.${currentUser.uid}`]: false });
    }, 2000);
  };

  const sendMessage = async () => {
    if (!text.trim()) return;
    const msg = text.trim();
    setText('');
    updateDoc(chatRef, { [`typing.${currentUser.uid}`]: false });

    await addDoc(collection(db, 'messages', chatId, 'items'), {
      text: msg,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
      deliveredTo: [],
      seenBy: [],
    });
  };

  const renderItem = ({ item, index }: any) => {
    const isMe = item.senderId === currentUser.uid;
    const prevMsg = messages[index + 1];
    
    // Status Logic
    const isRead = item.seenBy?.length > 0;
    const isDelivered = item.deliveredTo?.length > 0;

    // Glowing Border Color
    let glowColor = '#3B82F6'; // Blue: Sent
    if (isRead) glowColor = '#10B981'; // Green: Read
    else if (isDelivered) glowColor = '#F59E0B'; // Orange: Delivered

    const date = item.createdAt?.seconds ? new Date(item.createdAt.seconds * 1000) : new Date();
    const timeStr = format(date, 'p');

    const showDateSeparator = !prevMsg || 
      (prevMsg.createdAt?.seconds && 
       getDateLabel(new Date(prevMsg.createdAt.seconds * 1000)) !== getDateLabel(date));

    return (
      <View>
        {showDateSeparator && (
          <View style={styles.dateSeparator}>
            <View style={styles.dateLine} />
            <Text style={styles.dateText}>{getDateLabel(date)}</Text>
            <View style={styles.dateLine} />
          </View>
        )}
        
        <View style={[styles.messageRow, isMe ? styles.myRow : styles.otherRow]}>
          <View style={[
            styles.bubble, 
            isMe ? styles.myBubble : styles.otherBubble,
            isMe && { 
                borderColor: glowColor, 
                borderWidth: 1.5,
                // Shadow/Glow effect
                shadowColor: glowColor,
                shadowOpacity: 0.5,
                shadowRadius: 6,
                elevation: 5 
            }
          ]}>
            <Text style={[styles.messageText, isMe ? styles.myText : styles.otherText]}>
              {item.text}
            </Text>
            <View style={styles.bubbleMeta}>
              <Text style={[styles.timestamp, isMe ? styles.myTimestamp : styles.otherTimestamp]}>
                {timeStr}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" />
      
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerBtn}>
          <Feather name="chevron-left" size={26} color="#FFF" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <View style={styles.avatar}>
             <Text style={styles.avatarText}>{user.displayName?.[0]}</Text>
             <View style={[styles.onlineDot, { backgroundColor: otherTyping ? '#6366F1' : '#10B981' }]} />
          </View>
          <View style={{ alignItems: 'flex-start' }}>
            <Text style={styles.headerTitle}>{user.displayName}</Text>
            {otherTyping ? <TypingIndicator /> : <Text style={styles.headerStatus}>Active now</Text>}
          </View>
        </View>

        <TouchableOpacity style={styles.headerBtn}>
          <Feather name="more-vertical" size={22} color="#FFF" />
        </TouchableOpacity>
      </View>

      <FlatList
        inverted
        data={messages}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View style={styles.inputArea}>
          <View style={styles.inputShadow}>
            <TouchableOpacity style={styles.iconBtn}>
              <Feather name="image" size={20} color="#6B7280" />
            </TouchableOpacity>
            <TextInput 
                value={text} 
                onChangeText={handleTextChange} 
                placeholder="Write a message..." 
                placeholderTextColor="#9CA3AF" 
                style={styles.input} 
                multiline 
            />
            <TouchableOpacity 
                onPress={sendMessage} 
                disabled={!text.trim()} 
                style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            >
              <Ionicons name="send" size={18} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#000',
    borderBottomWidth: 1,
    borderColor: '#333',
  },
  headerBtn: { width: 30, height: 40, justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', marginLeft: 10 },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  headerStatus: { fontSize: 11, color: '#9CA3AF' },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#6366F1',
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  avatarText: { color: '#FFF', fontSize: 14, fontWeight: 'bold' },
  onlineDot: {
    position: 'absolute', bottom: 0, right: 0, width: 11, height: 11,
    borderRadius: 6, borderWidth: 2, borderColor: '#000',
  },

  typingContainer: { flexDirection: 'row', alignItems: 'center', height: 15, marginTop: 2 },
  typingDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: '#6366F1', marginHorizontal: 1 },

  listContent: { paddingHorizontal: 16, paddingVertical: 10 },
  dateSeparator: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dateLine: { flex: 1, height: 1, backgroundColor: '#333' },
  dateText: { marginHorizontal: 10, fontSize: 11, color: '#9CA3AF', fontWeight: 'bold' },

  messageRow: { flexDirection: 'row', width: '100%', marginBottom: 8 },
  myRow: { justifyContent: 'flex-end' },
  otherRow: { justifyContent: 'flex-start' },

  bubble: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  myBubble: { backgroundColor: '#111827' },
  otherBubble: { backgroundColor: '#111827', borderWidth: 1, borderColor: 'gray', borderRadius: 8 },
  
  messageText: { fontSize: 15, lineHeight: 21 },
  myText: { color: '#FFF' },
  otherText: { color: '#fff' },
  bubbleMeta: { alignSelf: 'flex-end', marginTop: 4 },
  timestamp: { fontSize: 9 },
  myTimestamp: { color: 'rgba(255,255,255,0.5)' },
  otherTimestamp: { color: '#9CA3AF' },

  inputArea: { padding: 12, backgroundColor: '#000' },
  inputShadow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', borderRadius: 28,
    paddingHorizontal: 8, paddingVertical: 6, elevation: 4,
  },
  iconBtn: { padding: 10 },
  input: { flex: 1, fontSize: 15, color: '#111827', maxHeight: 100 },
  sendBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#6366F1', justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: '#E5E7EB' },
});

export default ChatScreen;