import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyAYsX3_bGDBeyBASTp5TxuMx8a-MgI_Wwo',
  authDomain: 'paginas-webs-d78fa.firebaseapp.com',
  projectId: 'paginas-webs-d78fa',
  storageBucket: 'paginas-webs-d78fa.firebasestorage.app',
  messagingSenderId: '644072827064',
  appId: '1:644072827064:web:e401ea208aa8308a576c4d',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
export const db = getFirestore(app);
export const auth = getAuth(app);
