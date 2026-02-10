import React, { useState, useRef } from 'react'
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Input } from '../components'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../firebase/firebase'
import { useDispatch } from 'react-redux'
import { login } from '../redux/reducers/AuthSlice';
import { createUserProfile } from '../services/userService'

const Register = () => {
  const dispatch = useDispatch()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const scaleAnim = useRef(new Animated.Value(1)).current

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start()
  }

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      useNativeDriver: true,
    }).start()
  }

  const handleSignup = async () => {
    if (!email || !password) {
      alert('Please fill all fields')
      return
    }

    try {
      setLoading(true)
      const res = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      )

      await createUserProfile(res.user.uid, res.user.email)

      dispatch(
        login({
          uid: res.user.uid,
          email: res.user.email,
        })
      )
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>
          Start chatting on Random ✨
        </Text>
      </View>

      <View style={styles.card}>
        <Input
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
        />
        <Input
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={styles.input}
        />

        <TouchableWithoutFeedback
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          onPress={handleSignup}
        >
          <Animated.View
            style={[
              styles.signupButton,
              { transform: [{ scale: scaleAnim }] },
            ]}
          >
            <Text style={styles.signupText}>
              {loading ? 'Creating...' : 'Sign Up'}
            </Text>
          </Animated.View>
        </TouchableWithoutFeedback>
      </View>

      <Text style={styles.footer}>
        Already have an account?
        <Text style={styles.login}> Login</Text>
      </Text>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    paddingHorizontal: 20,
  },

  header: {
    marginTop: 60,
    marginBottom: 30,
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#F8FAFC',
  },

  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 6,
  },

  card: {
    backgroundColor: '#020617',
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: '#1E293B',
  },

  input: {
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingLeft: 14,
    height: 48,
    marginBottom: 14,
    color: '#F8FAFC',
  },

  signupButton: {
    backgroundColor: '#6366F1',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 6,
  },

  signupText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    marginTop: 30,
  },

  login: {
    color: '#6366F1',
    fontWeight: '600',
  },
})

export default Register
