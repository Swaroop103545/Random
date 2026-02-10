import {doc, setDoc, getDoc, serverTimestamp} from "firebase/firestore";
import { db } from '../firebase/firebase';

export const createUserProfile = async (
  uid: string,
  email: string | null
) => {
  await setDoc(doc(db, "users", uid), {
    uid,
    email,
    createdAt: serverTimestamp(),
    displayName: email?.split("@")[0] ?? "Random User",
    photoURL: null,
  })
}

export const getUserProfile = async (uid: string) => {
  const snap = await getDoc(doc(db, "users", uid))
  return snap.exists() ? snap.data() : null
}

export const createUserProfileIfNotExists = async (
  uid: string,
  email: string | null
) => {
  const ref = doc(db, "users", uid);
  const snap = await getDoc(ref);

  if(!snap.exists()) {
    await setDoc(ref, {
      uid,
      email,
      createdAt: serverTimestamp(),
      displayName: email?.split("@")[0] ?? "Random User",
      photoURL: null
    })
  }
}