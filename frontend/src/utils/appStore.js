import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import adminReducer from "./adminSlice";

const appStore = configureStore({
    reducer: {
        auth: authReducer,
        admin: adminReducer,
    },
});

export default appStore;
