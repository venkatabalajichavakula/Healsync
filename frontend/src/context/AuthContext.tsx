import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  signInWithPopup, 
  GoogleAuthProvider, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

interface SessionType {
  access_token: string | null;
}

interface AuthContextType {
  user: User | null;
  session: SessionType | null;
  loading: boolean;
  role: 'patient' | 'clinician' | 'admin';
  username: string;
  preferredLanguage: string;
  signIn: (email: string, password: string) => Promise<any>;
  signUp: (email: string, password: string, role: 'patient' | 'clinician' | 'admin', fullName: string, preferredLanguage: string) => Promise<any>;
  signOut: () => Promise<void>;
  signInWithGoogle: () => Promise<any>;
  resetPassword: (email: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<SessionType | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Profile settings
  const [role, setRole] = useState<'patient' | 'clinician' | 'admin'>('patient');
  const [username, setUsername] = useState<string>('');
  const [preferredLanguage, setPreferredLanguage] = useState<string>('en');

  useEffect(() => {
    // Listen for auth state change
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      
      if (currentUser) {
        // Fetch JWT Token for audit/backend integrations
        const token = await currentUser.getIdToken();
        setSession({ access_token: token });

        // Retrieve custom profile document from Firestore
        try {
          const profileRef = doc(db, 'profiles', currentUser.uid);
          const profileSnap = await getDoc(profileRef);

          if (profileSnap.exists()) {
            const data = profileSnap.data();
            const userRole = data.role === 'clinician' || data.role === 'admin' ? data.role : 'patient';
            setRole(userRole);
            setUsername(data.full_name || currentUser.displayName || currentUser.email?.split('@')[0] || 'User');
            setPreferredLanguage(data.preferred_language || 'en');
          } else {
            // Default profile for new external loggers (e.g. Google OAuth)
            const defaultName = currentUser.displayName || currentUser.email?.split('@')[0] || 'User';
            const defaultRole = 'patient';
            const defaultLang = 'en';

            await setDoc(profileRef, {
              id: currentUser.uid,
              full_name: defaultName,
              role: defaultRole,
              preferred_language: defaultLang,
              created_at: new Date().toISOString()
            });

            setRole(defaultRole);
            setUsername(defaultName);
            setPreferredLanguage(defaultLang);
          }
        } catch (err) {
          console.error('Error fetching/creating profile:', err);
          // Fallback defaults if firestore rules blocks select before setup
          setRole('patient');
          setUsername(currentUser.displayName || currentUser.email?.split('@')[0] || 'User');
          setPreferredLanguage('en');
        }
      } else {
        setSession(null);
        setRole('patient');
        setUsername('');
        setPreferredLanguage('en');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (
    email: string,
    password: string,
    userRole: 'patient' | 'clinician' | 'admin',
    fullName: string,
    lang: string
  ) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const currentUser = cred.user;

    // Create a user profile inside Firestore database
    await setDoc(doc(db, 'profiles', currentUser.uid), {
      id: currentUser.uid,
      full_name: fullName,
      role: userRole,
      preferred_language: lang,
      created_at: new Date().toISOString()
    });

    return cred;
  };

  const signOut = async () => {
    return firebaseSignOut(auth);
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider);
  };

  const resetPassword = async (email: string) => {
    return sendPasswordResetEmail(auth, email);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      role,
      username,
      preferredLanguage,
      signIn,
      signUp,
      signOut,
      signInWithGoogle,
      resetPassword
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
