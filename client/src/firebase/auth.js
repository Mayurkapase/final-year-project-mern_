import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, provider, db } from "./firebaseConfig";

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    if (!user) {
      console.error("No user data found.");
      return;
    }

    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: user.displayName || "",
        email: user.email || "",
        photoURL: user.photoURL || "",
        createdAt: new Date(),
      });
    }

    console.log("User logged in and data stored:", user);
    return user;
  } catch (error) {
    if (error.code === "auth/popup-closed-by-user") {
      console.warn("Popup was closed. Trying redirect...");
      await signInWithRedirect(auth, provider);
    } else {
      console.error("Error signing in:", error.message);
    }
  }
};
