import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyANS2kzV2iivh4tu-sp4u1wqiaY8KIhoJg",
  authDomain: "smart-lab-system-ba97a.firebaseapp.com",
  projectId: "smart-lab-system-ba97a",
  storageBucket: "smart-lab-system-ba97a.appspot.com", 
  messagingSenderId: "702426935868",
  appId: "1:702426935868:web:57ebf6cca6fa026bbc8939",
  measurementId: "G-3Y80D3MVD9"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getFirestore(app);
auth.useDeviceLanguage();

export { auth, provider, db };