import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import React from 'react';
import { Button, Input } from '../components';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { login } from '../redux/reducers/AuthSlice';
import { LoginUser } from '../firebase/LoginUser';

const LoginScreen = ({navigation}: any) => {
  const dispatch = useDispatch();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const handleLogin = async () => {
    try {
      const user = await LoginUser(email, password);
      dispatch(login({
        uid: user.uid,
        email: user.email
      }));
    } catch (error) {
      alert(error.message);
    }
  }
  return (
    <SafeAreaView style={styles.container}>
      {/* Logo */}
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logo}
          resizeMode='contain'
        />
        <Text style={styles.title}>Welcome to Random</Text>
        <Text style={styles.subtitle}>Chat with Bittu, anytime ✨</Text>
      </View>

      {/* Card */}
      <View style={styles.card}>
        <Input placeholder='Email' value={email} onChangeText={setEmail} style={styles.input} />
        <Input placeholder='Password' value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />

        <Button
          title='Login'
          onPress={handleLogin}
          style={styles.primaryButton}
          labelStyle={styles.primaryButtonText}
        />

        <Text style={styles.orText}>OR</Text>

        {/* Social Login */}
        <View style={styles.socialRow}>
          <TouchableOpacity style={[styles.socialButton, styles.google]}>
            <Text style={styles.socialText}>Google</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.socialButton, styles.facebook]}>
            <Text style={styles.socialText}>Facebook</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Footer */}
      <Text style={styles.footerText}>
        Don’t have an account?
        <Text style={styles.signupText} onPress={() => {navigation.navigate('Register')}}> Sign Up</Text>
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e3e6e8',
    paddingHorizontal: 20,
  },

  logoContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 30,
  },

  logo: {
    height: 120,
    width: 120,
    borderRadius: 28,
  },

  title: {
    fontSize: 24,
    fontWeight: '700',
    marginTop: 16,
    color: '#111',
  },

  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 6,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },

  input: {
    borderWidth: 1,
    borderColor: '#E1E4EA',
    borderRadius: 10,
    paddingLeft: 14,
    marginBottom: 14,
    height: 48,
  },

  primaryButton: {
    backgroundColor: '#4A6CF7',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 6,
  },

  primaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },

  orText: {
    textAlign: 'center',
    marginVertical: 16,
    color: '#999',
    fontSize: 13,
  },

  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  socialButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },

  google: {
    backgroundColor: '#DB4437',
    marginRight: 10,
  },

  facebook: {
    backgroundColor: '#4267B2',
  },

  socialText: {
    color: '#fff',
    fontWeight: '600',
  },

  footerText: {
    textAlign: 'center',
    marginTop: 24,
    color: '#555',
  },

  signupText: {
    color: '#4A6CF7',
    fontWeight: '600',
  },
});

export default LoginScreen;
