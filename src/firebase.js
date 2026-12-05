import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithCredential, signOut, updateProfile } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc, increment } from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Capacitor } from "@capacitor/core";
import { SocialLogin } from "@capgo/capacitor-social-login";

const firebaseConfig = {
  apiKey: "AIzaSyBf09erWA43vU3dXmI5_JnRHZnC1aohOQ0",
  authDomain: "app-masperto-ubs-upa-hospital.firebaseapp.com",
  projectId: "app-masperto-ubs-upa-hospital",
  storageBucket: "app-masperto-ubs-upa-hospital.firebasestorage.app",
  messagingSenderId: "794570861236",
  appId: "1:794570861236:web:2ad037fd505a05234245e1"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

const WEB_CLIENT_ID = "794570861236-rkldud2jcr6qhjbvg0thbv7n438ts8gp.apps.googleusercontent.com";

export const uploadAvatar = async (uid, file) => {
  const storageRef = ref(storage, `avatars/${uid}`);
  await uploadBytes(storageRef, file);
  const downloadURL = await getDownloadURL(storageRef);
  
  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: downloadURL });
  }
  
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, { photoURL: downloadURL }, { merge: true });
  
  return downloadURL;
};

let socialLoginInitialized = false;
const ensureSocialLoginInitialized = async () => {
  if (socialLoginInitialized) return;
  await SocialLogin.initialize({
    google: {
      webClientId: WEB_CLIENT_ID,
    }
  });
  socialLoginInitialized = true;
};

const ensureUserProfile = async (user) => {
  const userRef = doc(db, "users", user.uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      name: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
      points: 0,
      joinedAt: new Date().toISOString()
    });
  }
};

export const loginWithGoogle = async () => {
  try {
    if (Capacitor.isNativePlatform()) {
      await ensureSocialLoginInitialized();
      const res = await SocialLogin.login({ provider: "google", options: {} });
      const idToken = res.result?.idToken;
      if (!idToken) {
        throw new Error("No idToken returned from native Google Sign-In");
      }
      const credential = GoogleAuthProvider.credential(idToken);
      const result = await signInWithCredential(auth, credential);
      await ensureUserProfile(result.user);
      return result.user;
    } else {
      const result = await signInWithPopup(auth, googleProvider);
      await ensureUserProfile(result.user);
      return result.user;
    }
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

export const logout = () => signOut(auth);

export const addPoints = async (uid, amount) => {
  if (!uid) return;
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, { points: increment(amount) }, { merge: true });
};

export const updateUserData = async (uid, data) => {
  if (!uid) return;
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, data, { merge: true });
};
