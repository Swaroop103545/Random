import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AuthNav from "./AuthNav";
import MainNav from "./MainNav";
import { useDispatch, useSelector } from "react-redux";
import {onAuthStateChanged} from 'firebase/auth';
import { getUserProfile } from "../services/userService";
import { login, logout } from "../redux/reducers/AuthSlice";
import { auth } from "../firebase/firebase";

const RootNavigation = () => {
  const dispatch = useDispatch();
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async user => {
      if(user) {
        const profile = await getUserProfile(user.uid);

        dispatch(
          login({
            uid: user.uid,
            email: user.email,
            displayName: profile?.displayName,
            photoURL: profile?.photoURL
          })
        )
      } else {
        dispatch(logout());
      }
    })

    return unsub
  }, [])
  const { isLoggedIn } = useSelector((state: any) => state.auth);
  return (
    <NavigationContainer>
      {isLoggedIn ? <MainNav /> : <AuthNav />}
    </NavigationContainer>
  );
};

export default RootNavigation;