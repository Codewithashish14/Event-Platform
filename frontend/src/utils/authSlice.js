import { createSlice } from "@reduxjs/toolkit";

// Read the saved login (if any) when the app starts
const loadSavedLogin = () => {
    try {
        return {
            token: localStorage.getItem("token"),
            organization: JSON.parse(localStorage.getItem("organization")),
        };
    } catch (error) {
        return { token: null, organization: null };
    }
};

const authSlice = createSlice({
    name: "auth",
    initialState: loadSavedLogin(),
    reducers: {
        setCredentials: (state, action) => {
            state.token = action.payload.token;
            state.organization = action.payload.organization;
        },
        clearCredentials: (state) => {
            state.token = null;
            state.organization = null;
        },
    },
});

export const { setCredentials, clearCredentials } = authSlice.actions;

// These two also save to / clear localStorage, so the login survives a page refresh
export const loginUser = (data) => (dispatch) => {
    localStorage.setItem("token", data.token);
    localStorage.setItem("organization", JSON.stringify(data.organization));
    dispatch(setCredentials(data));
};

export const logoutUser = () => (dispatch) => {
    localStorage.removeItem("token");
    localStorage.removeItem("organization");
    dispatch(clearCredentials());
};

export default authSlice.reducer;
