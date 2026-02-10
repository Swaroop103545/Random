import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { ChatScreen, HomeScreen, UsersListScreen } from "../screens";

const MainStackParams = {
  Users: undefined,
}

const Stack = createNativeStackNavigator();

const MainNav = () => {
  return (
    <Stack.Navigator 
      screenOptions={{headerShown: false, animation: "slide_from_right"}}
    >
      {/* <Stack.Screen name="Home" component={HomeScreen} /> */}
      <Stack.Screen name="Users" component={UsersListScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
};


export default MainNav;