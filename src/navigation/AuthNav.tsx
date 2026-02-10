import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LoginScreen, Register } from "../screens";

export type AuthParams = {
  Login: undefined;
  Register: undefined;
};

const Stack = createNativeStackNavigator<AuthParams>();

const AuthNav = () => {
  return(
    <Stack.Navigator 
      initialRouteName="Login"
      screenOptions={{
        headerShown: false,
        animation: "slide_from_right"
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={Register} />
    </Stack.Navigator>
  )
}

export default AuthNav