import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, View } from 'react-native';
import auth from '@react-native-firebase/auth';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { getProfile, UserProfile } from './src/services/auth';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

export default function App() {
  const [initializing, setInitializing] = useState(true);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    // Oturum durumunu dinler: giriş/çıkış/uygulama yeniden açılışı
    return auth().onAuthStateChanged(async user => {
      if (!user) {
        setProfile(null);
        setInitializing(false);
        return;
      }
      try {
        // Kayıt sırasında profil henüz yazılmamış olabilir; kısa süre tekrar dene
        let p = await getProfile(user.uid);
        for (let i = 0; !p && i < 3; i++) {
          await new Promise<void>(r => setTimeout(() => r(), 500));
          p = await getProfile(user.uid);
        }
        setProfile(p);
      } catch {
        setProfile(null);
      }
      setInitializing(false);
    });
  }, []);

  let content;
  if (initializing) {
    content = (
      <View
        style={{
          flex: 1,
          backgroundColor: '#000',
          justifyContent: 'center',
        }}>
        <ActivityIndicator color="#fff" />
      </View>
    );
  } else if (profile) {
    content = <HomeScreen profile={profile} />;
  } else if (showRegister) {
    content = (
      <RegisterScreen
        onNavigateToLogin={() => setShowRegister(false)}
        onRegistered={setProfile}
      />
    );
  } else {
    content = <LoginScreen onNavigateToRegister={() => setShowRegister(true)} />;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      {content}
    </SafeAreaProvider>
  );
}
