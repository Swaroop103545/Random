import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase/firebase';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from 'firebase/auth';
import { logout } from '../redux/reducers/AuthSlice';

const UsersListScreen = ({ navigation }: any) => {
  const currentUser = useSelector((state: any) => state.auth.user);
  const [users, setUsers] = useState<any[]>([]);
  const dispatch = useDispatch();

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'users'), snapshot => {
      const list = snapshot.docs
        .map(doc => doc.data())
        .filter(u => u.uid !== currentUser.uid);
      setUsers(list);
    });

    return unsub;
  }, []);

  const openChat = (user: any) => {
    const chatId = [currentUser.uid, user.uid].sort().join('_');

    navigation.navigate('Chat', {
      chatId,
      user,
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    dispatch(logout());
  };

  console.log(users);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Users</Text>

      <FlatList
        data={users}
        keyExtractor={item => item.uid}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.userCard}
            onPress={() => openChat(item)}
          >
            <Image
              source={{
                uri:
                  item.photoURL ??
                  `https://ui-avatars.com/api/?name=${item.displayName}`,
              }}
              style={styles.avatar}
            />
            <View>
              <Text style={styles.name}>{item.displayName}</Text>
              <Text style={styles.email}>{item.email}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity onPress={handleLogout} style={styles.logout}>
        <Text>Logout</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    padding: 16,
  },
  header: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 12,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    elevation: 2,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
  },
  email: {
    fontSize: 13,
    color: '#666',
  },
  logout: {
    backgroundColor: '#fff',
  }
});


export default UsersListScreen