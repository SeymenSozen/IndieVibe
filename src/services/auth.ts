import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export type Role = 'musician' | 'listener';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}

export async function register(
  email: string,
  password: string,
  displayName: string,
  role: Role,
): Promise<UserProfile> {
  const cred = await auth().createUserWithEmailAndPassword(email, password);
  const profile: UserProfile = {
    uid: cred.user.uid,
    email,
    displayName,
    role,
  };
  await cred.user.updateProfile({ displayName });
  await firestore()
    .collection('users')
    .doc(cred.user.uid)
    .set({ ...profile, createdAt: firestore.FieldValue.serverTimestamp() });
  return profile;
}

export async function login(email: string, password: string) {
  await auth().signInWithEmailAndPassword(email, password);
}

export function logout() {
  return auth().signOut();
}

export async function getProfile(uid: string): Promise<UserProfile | null> {
  const snap = await firestore().collection('users').doc(uid).get();
  return snap.exists() ? (snap.data() as UserProfile) : null;
}

export function getErrorMessage(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Geçersiz e-posta adresi.';
    case 'auth/user-disabled':
      return 'Bu hesap devre dışı bırakılmış.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-posta veya şifre hatalı.';
    case 'auth/email-already-in-use':
      return 'Bu e-posta zaten kayıtlı.';
    case 'auth/weak-password':
      return 'Şifre en az 6 karakter olmalı.';
    case 'auth/too-many-requests':
      return 'Çok fazla deneme yapıldı. Lütfen daha sonra tekrar dene.';
    case 'auth/network-request-failed':
      return 'İnternet bağlantını kontrol et.';
    case 'firestore/permission-denied':
      return 'Veritabanı izni yok (Firestore kurallarını kontrol et).';
    default:
      console.warn('Auth hatası:', code);
      return `Bir hata oluştu (${code ?? 'bilinmiyor'}). Lütfen tekrar dene.`;
  }
}
