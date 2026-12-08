import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';
import { connectAuthEmulator, getAuth, signInWithEmailAndPassword } from 'firebase/auth';
export const firebaseConfig = {
  apiKey: 'fake-api-key',
  authDomain: 'demo-rules-test.firebaseapp.com',
  projectId: 'demo-rules-test',
  appId: '1:123:web:abc',
};
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
await signInWithEmailAndPassword(auth, 'admin@rules.test', 'password123');
export const db = getFirestore(app);
connectFirestoreEmulator(db, '127.0.0.1', 8080);
