// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   FlatList,
//   TextInput,
//   TouchableOpacity,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';
// import {
//   collection,
//   addDoc,
//   onSnapshot,
//   orderBy,
//   query,
//   serverTimestamp,
//   doc,
//   updateDoc,
//   writeBatch,
// } from 'firebase/firestore';
// import { db } from '../firebase/firebase';
// import { useSelector } from 'react-redux';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const ChatScreen = ({ route }: any) => {
//   const { chatId, user } = route.params;
//   const currentUser = useSelector((s: any) => s.auth.user);

//   const [messages, setMessages] = useState<any[]>([]);
//   const [text, setText] = useState('');
//   const [otherTyping, setOtherTyping] = useState(false);

//   const chatRef = doc(db, 'chats', chatId);

//   /* ---------------- MESSAGE LISTENER ---------------- */
//   useEffect(() => {
//     const q = query(
//       collection(db, 'messages', chatId, 'items'),
//       orderBy('createdAt', 'desc')
//     );

//     const unsub = onSnapshot(q, snap => {
//       const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
//       setMessages(data);

//       // MARK DELIVERED
//       const batch = writeBatch(db);
//       data.forEach(m => {
//         if (
//           m.senderId !== currentUser.uid &&
//           !m.deliveredTo?.includes(currentUser.uid)
//         ) {
//           batch.update(
//             doc(db, 'messages', chatId, 'items', m.id),
//             { deliveredTo: [...(m.deliveredTo || []), currentUser.uid] }
//           );
//         }
//       });
//       batch.commit();
//     });

//     return unsub;
//   }, []);

//   /* ---------------- SEEN LOGIC ---------------- */
//   useEffect(() => {
//     if (!messages.length) return;

//     const batch = writeBatch(db);

//     messages.forEach(m => {
//       if (
//         m.senderId !== currentUser.uid &&
//         !m.seenBy?.includes(currentUser.uid)
//       ) {
//         batch.update(
//           doc(db, 'messages', chatId, 'items', m.id),
//           { seenBy: [...(m.seenBy || []), currentUser.uid] }
//         );
//       }
//     });

//     batch.commit();
//   }, [messages]);

//   /* ---------------- TYPING ---------------- */
//   useEffect(() => {
//     const unsub = onSnapshot(chatRef, snap => {
//       const typing = snap.data()?.typing || {};
//       setOtherTyping(
//         Object.entries(typing).some(
//           ([uid, val]: any) => uid !== currentUser.uid && val
//         )
//       );
//     });
//     return unsub;
//   }, []);

//   const updateTyping = async (v: boolean) => {
//     await updateDoc(chatRef, {
//       [`typing.${currentUser.uid}`]: v,
//     });
//   };

//   /* ---------------- SEND MESSAGE ---------------- */
//   const sendMessage = async () => {
//     if (!text.trim()) return;

//     await addDoc(collection(db, 'messages', chatId, 'items'), {
//       text,
//       senderId: currentUser.uid,
//       createdAt: serverTimestamp(),
//       deliveredTo: [],
//       seenBy: [],
//     });

//     setText('');
//     updateTyping(false);
//   };

//   /* ---------------- HELPERS ---------------- */
//   const formatTime = (ts: any) => {
//     if (!ts?.seconds) return '';
//     return new Date(ts.seconds * 1000).toLocaleTimeString([], {
//       hour: '2-digit',
//       minute: '2-digit',
//     });
//   };

//   const getMyBubbleStyle = (m: any) => {
//     if (m.seenBy?.length) return styles.readBubble;
//     if (m.deliveredTo?.length) return styles.deliveredBubble;
//     return styles.sentBubble;
//   };

//   /* ---------------- RENDER MESSAGE ---------------- */
//   const renderItem = ({ item }: any) => {
//     const isMe = item.senderId === currentUser.uid;

//     return (
//       <View style={[styles.row, isMe ? styles.right : styles.left]}>
//         <View
//           style={[
//             styles.bubble,
//             isMe ? getMyBubbleStyle(item) : styles.otherBubble,
//           ]}
//         >
//           <Text style={[styles.text, isMe && styles.myText]}>
//             {item.text}
//           </Text>
//           <Text style={styles.time}>{formatTime(item.createdAt)}</Text>
//         </View>
//       </View>
//     );
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Header */}
//       <View style={styles.header}>
//         <View style={styles.avatar}>
//           <Text style={styles.avatarText}>
//             {user.displayName?.[0]?.toUpperCase()}
//           </Text>
//         </View>
//         <Text style={styles.headerTitle}>{user.displayName}</Text>
//       </View>

//       <FlatList
//         inverted
//         data={messages}
//         keyExtractor={i => i.id}
//         renderItem={renderItem}
//         contentContainerStyle={{ padding: 12 }}
//       />

//       {otherTyping && <Text style={styles.typing}>typing…</Text>}

//       <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
//         <View style={styles.inputRow}>
//           <TextInput
//             value={text}
//             onChangeText={t => {
//               setText(t);
//               updateTyping(!!t);
//             }}
//             onBlur={() => updateTyping(false)}
//             placeholder="Message"
//             style={styles.input}
//           />
//           <TouchableOpacity
//             onPress={sendMessage}
//             disabled={!text.trim()}
//             style={[styles.sendBtn, !text && { opacity: 0.4 }]}
//           >
//             <Text style={styles.send}>➤</Text>
//           </TouchableOpacity>
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#F9FAFB' },

//   header: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     padding: 14,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderColor: '#E5E7EB',
//   },
//   headerTitle: { fontSize: 17, fontWeight: '600' },

//   avatar: {
//     width: 36,
//     height: 36,
//     borderRadius: 18,
//     backgroundColor: '#2563EB',
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginRight: 10,
//   },
//   avatarText: { color: '#fff', fontWeight: '700' },

//   row: { marginVertical: 6 },
//   left: { alignItems: 'flex-start' },
//   right: { alignItems: 'flex-end' },

//   bubble: {
//     maxWidth: '78%',
//     paddingHorizontal: 14,
//     paddingVertical: 10,
//     borderRadius: 18,
//   },

//   /* MESSAGE STATES */
//   sentBubble: {
//     backgroundColor: '#3B82F6', // blue
//     borderBottomRightRadius: 4,
//   },
//   deliveredBubble: {
//     backgroundColor: '#F97316', // orange
//     borderBottomRightRadius: 4,
//   },
//   readBubble: {
//     backgroundColor: '#22C55E', // green
//     borderBottomRightRadius: 4,
//   },

//   otherBubble: {
//     backgroundColor: '#E5E7EB',
//     borderBottomLeftRadius: 4,
//   },

//   text: {
//     fontSize: 15,
//     lineHeight: 20,
//     color: '#111827',
//   },
//   myText: {
//     color: '#fff',
//   },

//   time: {
//     fontSize: 10,
//     color: 'rgba(255,255,255,0.8)',
//     alignSelf: 'flex-end',
//     marginTop: 4,
//   },

//   typing: {
//     fontSize: 12,
//     color: '#6B7280',
//     marginLeft: 16,
//     marginBottom: 6,
//   },

//   inputRow: {
//     flexDirection: 'row',
//     padding: 10,
//     backgroundColor: '#fff',
//     borderTopWidth: 1,
//     borderColor: '#E5E7EB',
//   },
//   input: {
//     flex: 1,
//     backgroundColor: '#F3F4F6',
//     borderRadius: 22,
//     paddingHorizontal: 14,
//   },
//   sendBtn: {
//     width: 44,
//     height: 44,
//     backgroundColor: '#2563EB',
//     borderRadius: 22,
//     alignItems: 'center',
//     justifyContent: 'center',
//     marginLeft: 8,
//   },
//   send: { color: '#fff', fontSize: 18 },
// });


// export default ChatScreen;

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
  Image,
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

const ChatScreen = ({ route }: any) => {
  const { chatId, user } = route.params;
  const currentUser = useSelector((s: any) => s.auth.user);

  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [otherTyping, setOtherTyping] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const chatRef = doc(db, 'chats', chatId);

  /* ---------------- MESSAGE & STATUS LISTENER ---------------- */
  useEffect(() => {
    const q = query(
      collection(db, 'messages', chatId, 'items'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setMessages(data);

      // Handle Delivery/Seen Logic in one pass
      const batch = writeBatch(db);
      let needsCommit = false;

      data.forEach((m) => {
        if (m.senderId !== currentUser.uid) {
          const updates: any = {};
          if (!m.deliveredTo?.includes(currentUser.uid)) {
            updates.deliveredTo = [...(m.deliveredTo || []), currentUser.uid];
          }
          if (!m.seenBy?.includes(currentUser.uid)) {
            updates.seenBy = [...(m.seenBy || []), currentUser.uid];
          }

          if (Object.keys(updates).length > 0) {
            batch.update(doc(db, 'messages', chatId, 'items', m.id), updates);
            needsCommit = true;
          }
        }
      });

      if (needsCommit) batch.commit();
    });

    return unsub;
  }, [chatId, currentUser.uid]);

  /* ---------------- TYPING LOGIC ---------------- */
  useEffect(() => {
    const unsub = onSnapshot(chatRef, (snap) => {
      const typing = snap.data()?.typing || {};
      setOtherTyping(
        Object.entries(typing).some(([uid, val]: any) => uid !== currentUser.uid && val)
      );
    });
    return unsub;
  }, []);

  const updateTyping = (v: boolean) => {
    updateDoc(chatRef, { [`typing.${currentUser.uid}`]: v });
  };

  const sendMessage = async () => {
    if (!text.trim()) return;
    const currentText = text;
    setText('');
    updateTyping(false);

    await addDoc(collection(db, 'messages', chatId, 'items'), {
      text: currentText,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
      deliveredTo: [],
      seenBy: [],
    });
  };

  /* ---------------- COMPONENTS ---------------- */

  const StatusIcon = ({ item }: { item: any }) => {
    const isRead = item.seenBy?.length > 0;
    const isDelivered = item.deliveredTo?.length > 0;

    if (isRead) return <Text style={[styles.statusCheck, { color: '#34B7F1' }]}>✓✓</Text>;
    if (isDelivered) return <Text style={[styles.statusCheck, { color: '#9CA3AF' }]}>✓✓</Text>;
    return <Text style={[styles.statusCheck, { color: '#9CA3AF' }]}>✓</Text>;
  };

  const renderItem = ({ item }: any) => {
    const isMe = item.senderId === currentUser.uid;
    const timestamp = item.createdAt?.seconds 
      ? new Date(item.createdAt.seconds * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
      : '';

    return (
      <View style={[styles.messageRow, isMe ? styles.myRow : styles.otherRow]}>
        <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}>
          <Text style={[styles.messageText, isMe ? styles.myText : styles.otherText]}>
            {item.text}
          </Text>
          <View style={styles.bubbleMeta}>
            <Text style={[styles.timestamp, isMe ? styles.myTimestamp : styles.otherTimestamp]}>
              {timestamp}
            </Text>
            {isMe && <StatusIcon item={item} />}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.displayName?.[0]}</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>{user.displayName}</Text>
          <Text style={styles.headerStatus}>{otherTyping ? 'typing...' : 'Online'}</Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        inverted
        data={messages}
        keyExtractor={(i) => i.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={10}>
        <View style={styles.inputContainer}>
          <TextInput
            value={text}
            onChangeText={(t) => {
              setText(t);
              updateTyping(t.length > 0);
            }}
            placeholder="Message..."
            placeholderTextColor="#9CA3AF"
            style={styles.input}
            multiline
          />
          <TouchableOpacity 
            onPress={sendMessage} 
            disabled={!text.trim()} 
            style={[styles.sendButton, !text.trim() && styles.sendDisabled]}
          >
            <Text style={styles.sendIcon}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderColor: '#E5E7EB',
  },
  headerTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  headerStatus: { fontSize: 12, color: '#10B981' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: { color: '#FFF', fontWeight: 'bold', fontSize: 16 },

  listContent: { paddingHorizontal: 16, paddingVertical: 20 },
  messageRow: { marginBottom: 4, flexDirection: 'row', width: '100%' },
  myRow: { justifyContent: 'flex-end' },
  otherRow: { justifyContent: 'flex-start' },

  bubble: {
    maxWidth: '80%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  myBubble: {
    backgroundColor: '#6366F1',
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  messageText: { fontSize: 16, lineHeight: 22 },
  myText: { color: '#FFF' },
  otherText: { color: '#1F2937' },

  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginTop: 2,
  },
  timestamp: { fontSize: 10, marginRight: 4 },
  myTimestamp: { color: 'rgba(255,255,255,0.7)' },
  otherTimestamp: { color: '#9CA3AF' },
  statusCheck: { fontSize: 11, fontWeight: 'bold' },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 10,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
  },
  input: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
    marginRight: 8,
    fontSize: 16,
    maxHeight: 100,
    color: '#111827',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendDisabled: { backgroundColor: '#E5E7EB' },
  sendIcon: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
});

export default ChatScreen;