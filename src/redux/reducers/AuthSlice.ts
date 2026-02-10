import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type user = {
  uid: string,
  email: string | null
}


type userProfile = {
  uid: string,
  email: string | null,
  displayName?: string,
  photoURL?: string
}

type AuthState = {
  user: userProfile | null,
  isLoggedIn: boolean
}

const initialState: AuthState = {
  user: null,
  isLoggedIn: false
}

const AuthSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action: PayloadAction<userProfile>) => {
      state.user = action.payload
      state.isLoggedIn = true
    },
    logout: (state, action: PayloadAction<userProfile>) => {
      state.user = null
      state.isLoggedIn = false
    }
  }
})

export const {login, logout} = AuthSlice.actions
export default AuthSlice.reducer