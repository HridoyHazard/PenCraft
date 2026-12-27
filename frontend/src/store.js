import { configureStore } from "@reduxjs/toolkit";
import authReducer, { logout, setCredentials } from "./slices/authSlice";
import { apiSlice } from "./slices/apiSlice";
import { clearStoredUser, saveStoredUser } from "./utils/authStorage";

// Keep storage writes out of reducers so state updates remain pure.
const authPersistenceMiddleware = (storeApi) => (next) => (action) => {
  const result = next(action);

  if (setCredentials.match(action)) {
    saveStoredUser(storeApi.getState().auth.userInfo);
  } else if (logout.match(action)) {
    clearStoredUser();
    // Do not leave one writer's profile or dashboard data in memory for the
    // next person who signs in on a shared device.
    storeApi.dispatch(apiSlice.util.resetApiState());
  }

  return result;
};

const store = configureStore({
  reducer: {
    [apiSlice.reducerPath]: apiSlice.reducer,
    auth: authReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware, authPersistenceMiddleware),
  devTools: import.meta.env.DEV,
});

export default store;
