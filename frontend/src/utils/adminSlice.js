import { createSlice } from "@reduxjs/toolkit";

// The platform admin has a separate login from organizations
const loadSavedAdmin = () => {
    try {
        return { token: localStorage.getItem("adminToken"), admin: JSON.parse(localStorage.getItem("admin")) };
    } catch (error) {
        return { token: null, admin: null };
    }
};

const adminSlice = createSlice({
    name: "admin",
    initialState: loadSavedAdmin(),
    reducers: {
        setAdminCredentials: (state, action) => {
            state.token = action.payload.token;
            state.admin = action.payload.admin;
        },
        clearAdminCredentials: (state) => {
            state.token = null;
            state.admin = null;
        },
    },
});

export const { setAdminCredentials, clearAdminCredentials } = adminSlice.actions;

export const loginAdmin = (data) => (dispatch) => {
    localStorage.setItem("adminToken", data.token);
    localStorage.setItem("admin", JSON.stringify(data.admin));
    dispatch(setAdminCredentials(data));
};

export const logoutAdmin = () => (dispatch) => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("admin");
    dispatch(clearAdminCredentials());
};

export default adminSlice.reducer;
