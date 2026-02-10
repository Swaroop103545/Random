// import { View, Text } from 'react-native'
// import React from 'react'
// import { Button } from '../components'
// import { useDispatch, useSelector } from 'react-redux';
// import { logout } from '../redux/reducers/AuthSlice';
// import {signOut} from 'firebase/auth';
// import { auth } from '../firebase/firebase';
// import { SafeAreaView } from 'react-native-safe-area-context';

// const HomeScreen = () => {
//   const dispatch = useDispatch();

//   const user = useSelector((state: any) => state.auth.user);

//   const handleLogout = async () => {
//     await signOut(auth);
//     dispatch(logout());
//   }

//   console.log(user);
//   return (
//     <SafeAreaView>
//       <Text>HomeScreen</Text>
//       <Text>{user?.displayName}</Text>
//       <Button title='Logout' onPress={handleLogout} />
//     </SafeAreaView>
//   )
// }

// export default HomeScreen

import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';
import { logout } from '../redux/reducers/AuthSlice';
import { Button } from '../components';

const HomeScreen = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: any) => state.auth.user);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    dispatch(logout());
  };

  return (
    <SafeAreaView style={styles.container}>
      <Animated.View
        style={[
          styles.profileCard,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <Image
          source={{
            uri:
              user?.photoURL ??
              'https://ui-avatars.com/api/?name=' +
                user?.displayName,
          }}
          style={styles.avatar}
        />
        <Text style={styles.name}>Hi, {user?.displayName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </Animated.View>

      <Animated.View
        style={[
          styles.cardRow,
          {
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🔥 Activity</Text>
          <Text style={styles.cardText}>View your recent actions</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>⭐ Profile</Text>
          <Text style={styles.cardText}>Manage your account</Text>
        </View>
      </Animated.View>

      <View style={styles.logoutContainer}>
        <Button
          title="Logout"
          onPress={handleLogout}
          style={styles.logoutBtn}
          labelStyle={styles.logoutText}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FB',
    padding: 16,
  },

  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    alignItems: 'center',
    padding: 24,
    marginBottom: 20,
    elevation: 4,
  },

  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },

  name: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111',
  },

  email: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },

  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    elevation: 3,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },

  cardText: {
    fontSize: 13,
    color: '#666',
  },

  logoutContainer: {
    marginTop: 'auto',
  },

  logoutBtn: {
    backgroundColor: '#EF4444',
    borderRadius: 14,
    paddingVertical: 14,
  },

  logoutText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});


export default HomeScreen;
