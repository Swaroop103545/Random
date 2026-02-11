import React, { useState } from 'react';
import { 
  View, Text, StyleSheet, Image, TouchableOpacity, 
  KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { Button, Input } from '../components';
import { StatusModal } from '../components/StatusModal'; // Import here
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch } from 'react-redux';
import { login } from '../redux/reducers/AuthSlice';
import { LoginUser } from '../firebase/LoginUser';

const LoginScreen = ({ navigation }: any) => {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [modalContent, setModalContent] = useState({ title: '', message: '', type: 'error' as 'error' | 'success' });

  const showError = (title: string, message: string) => {
    setModalContent({ title, message, type: 'error' });
    setModalVisible(true);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      return showError('Missing Info', 'Please enter your email and password to continue.');
    }
    
    setLoading(true);
    try {
      const user = await LoginUser(email, password);
      dispatch(login({ uid: user.uid, email: user.email }));
    } catch (error: any) {
      showError('Login Failed', error.message || 'Check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ADD THE MODAL HERE */}
      <StatusModal 
        visible={modalVisible} 
        onClose={() => setModalVisible(false)}
        title={modalContent.title}
        message={modalContent.message}
        type={modalContent.type}
      />

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          <View style={styles.header}>
            <View style={styles.logoWrapper}>
              <Image source={require('../../assets/icon.png')} style={styles.logo} resizeMode='contain' />
            </View>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Chat with Bittu, anytime ✨</Text>
          </View>

          <View style={styles.form}>
            <Input 
              placeholder='Email Address' value={email} onChangeText={setEmail} 
              autoCapitalize="none" keyboardType="email-address" style={styles.input} 
            />
            
            <View>
              <Input 
                placeholder='Password' value={password} onChangeText={setPassword} 
                secureTextEntry style={styles.input} 
              />
              <TouchableOpacity style={styles.forgotPass} onPress={() => showError('Coming Soon', 'Password reset feature is being built!')}>
                <Text style={styles.forgotPassText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            <Button
              title={loading ? 'Logging in...' : 'Sign In'}
              onPress={handleLogin}
              style={styles.loginButton}
              labelStyle={styles.loginButtonText}
            />
          </View>

          <View style={styles.dividerRow}>
            <View style={styles.line} />
            <Text style={styles.orText}>or continue with</Text>
            <View style={styles.line} />
          </View>

          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn} onPress={() => showError('OIDC Error', 'Google Login is currently disabled.')}>
              <Text style={styles.socialBtnText}>Google</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.socialBtn, styles.fbBtn]}>
              <Text style={[styles.socialBtnText, { color: '#fff' }]}>Facebook</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don’t have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={styles.signupText}>Sign Up</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// ... keep your existing styles ...
// export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 50,
    marginBottom: 40,
  },
  logoWrapper: {
    shadowColor: '#4A6CF7',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 5,
  },
  logo: {
    height: 100,
    width: 100,
    borderRadius: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1A1D1E',
    marginTop: 20,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6F767E',
    marginTop: 8,
  },
  form: {
    width: '100%',
  },
  input: {
    backgroundColor: '#F4F4F4',
    borderWidth: 0,
    borderRadius: 16,
    paddingHorizontal: 18,
    height: 56,
    fontSize: 16,
    marginBottom: 16,
    color: '#1A1D1E',
  },
  forgotPass: {
    alignSelf: 'flex-end',
    marginBottom: 24,
    marginTop: -8,
  },
  forgotPassText: {
    color: '#4A6CF7',
    fontSize: 14,
    fontWeight: '600',
  },
  loginButton: {
    backgroundColor: '#4A6CF7',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A6CF7',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  loginButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#FFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 32,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#EFEFEF',
  },
  orText: {
    marginHorizontal: 12,
    color: '#9A9FA5',
    fontSize: 14,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#EFEFEF',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFF',
  },
  fbBtn: {
    backgroundColor: '#1877F2',
    borderColor: '#1877F2',
  },
  socialBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1D1E',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 40,
  },
  footerText: {
    color: '#6F767E',
    fontSize: 15,
  },
  signupText: {
    color: '#4A6CF7',
    fontSize: 15,
    fontWeight: '700',
  },
});

export default LoginScreen;