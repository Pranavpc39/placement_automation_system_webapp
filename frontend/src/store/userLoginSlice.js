import { createSlice } from "@reduxjs/toolkit";
import STATUSES from "../constants/statuses";
import USER_TYPES from "../constants/userTypes";
import getHostName from '../config/getHostName'
import axios from "axios";

const userLoginFromStorage = localStorage.getItem("userLogin")
  ? JSON.parse(localStorage.getItem("userLogin"))
  : null;

const userLoginSlice = createSlice({
  name: "userLogin",
  initialState: {
    status: STATUSES.LOADING,
    user: userLoginFromStorage,
  },
  reducers: {
    setStatus(state, action) {
      state.status = action.payload;
    },
    registerGuestSuccess(state, action) {
      return { status: STATUSES.SUCCESS, user: action.payload };
    },
    registerGuestFail(state, action) {
      return { status: STATUSES.ERROR, error: action.payload };
    },
    loginGuestSuccess(state, action) {
      return { status: STATUSES.SUCCESS, user: action.payload };
    },
    loginGuestFail(state, action) {
      return { status: STATUSES.ERROR, error: action.payload };
    },
    loginStudentSuccess(state, action) {
      return { status: STATUSES.SUCCESS, user: action.payload };
    },
    loginStudentFail(state, action) {
      return { status: STATUSES.ERROR, error: action.payload };
    },
    loginAdminSuccess(state, action) {
      return { status: STATUSES.SUCCESS, user: action.payload };
    },
    loginAdminFail(state, action) {
      return { status: STATUSES.ERROR, error: action.payload };
    },
    logout() {
      return {}
    }
  },
});

// Actions
export const {
  setStatus,
  registerGuestSuccess,
  registerGuestFail,
  loginGuestSuccess,
  loginGuestFail,
  loginStudentSuccess,
  loginStudentFail,
  loginAdminSuccess,
  loginAdminFail,
  logout
} = userLoginSlice.actions;

export default userLoginSlice.reducer;

// Thunks

export function registerGuestsAction(guestLoginData) {
  return async function registerGuestsActionThunk(dispatch, getState) {
    dispatch(setStatus(STATUSES.LOADING));
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const backendHostName = getHostName();
      const resourcePath = "/api/guests"
      const completeUrl = backendHostName + resourcePath
      const { data } = await axios.post(completeUrl, guestLoginData, config);
      const guestData = { userType: USER_TYPES.GUEST, token: data.token };
      dispatch(registerGuestSuccess(guestData));
      localStorage.setItem("userLogin", JSON.stringify(guestData));
      return {};
    } catch (err) {
      // Returned so the sign-up page can say what went wrong
      const result = { status: err.response?.status, message: err.response?.data?.message };
      dispatch(registerGuestFail(result.message || err.message));
      return { error: result };
    }
  };
}

export function loginGuestsAction(guestLoginData) {
  return async function loginGuestsActionThunk(dispatch, getState) {
    dispatch(setStatus(STATUSES.LOADING));
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const backendHostName = getHostName();
      const resourcePath = "/api/guests/login"
      const completeUrl = backendHostName + resourcePath
      const { data } = await axios.post(
        completeUrl,
        guestLoginData,
        config
      );

      const payload = {
        userType: USER_TYPES.GUEST,
        token: data.token,
        guest: data.guest,
      };
      dispatch(loginGuestSuccess(payload));
      localStorage.setItem(
        "userLogin",
        JSON.stringify({
          userType: USER_TYPES.GUEST,
          token: data.token,
        })
      );
    } catch (err) {
      console.log(err);
      dispatch(loginGuestFail(err.message));
    }
  };
}

export function loginStudentsAction(studentLoginData) {
  return async function loginStudentsActionThunk(dispatch, getState) {
    dispatch(setStatus(STATUSES.LOADING));
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const backendHostName = getHostName();
      const resourcePath = "/api/students/login"
      const completeUrl = backendHostName + resourcePath
      const { data } = await axios.post(
        completeUrl,
        studentLoginData,
        config
      );
      const payload = {
        userType: USER_TYPES.STUDENT,
        token: data.token,
        student: data.student,
      };
      dispatch(loginStudentSuccess(payload));
      localStorage.setItem(
        "userLogin",
        JSON.stringify({
          userType: USER_TYPES.STUDENT,
          token: data.token,
        })
      );
    } catch (err) {
      console.log(err);
      dispatch(loginStudentFail(err.message));
    }
  };
}

export function loginAdminAction(adminLoginData) {
  return async function loginAdminActionThunk(dispatch, getState) {
    dispatch(setStatus(STATUSES.LOADING));
    try {
      const config = {
        headers: {
          "Content-Type": "application/json",
        },
      };
      const backendHostName = getHostName();
      const resourcePath = "/api/admin/login"
      const completeUrl = backendHostName + resourcePath
      const { data } = await axios.post(
        completeUrl,
        adminLoginData,
        config
      );
      const payload = {
        userType: USER_TYPES.ADMIN,
        token: data.token,
      };
      dispatch(loginAdminSuccess(payload));
      localStorage.setItem("userLogin", JSON.stringify(payload));
    } catch (err) {
      console.log(err);
      dispatch(loginAdminFail(err.message));
    }
  };
}

// Tries student, then guest, then admin login one after another and stops at
// the first success. Firing all three at once let a late failure overwrite a
// successful login and wipe the user from the store.
export function loginAnyAction(loginData) {
  return async function loginAnyActionThunk(dispatch) {
    dispatch(setStatus(STATUSES.LOADING));
    const config = { headers: { "Content-Type": "application/json" } };
    const backendHostName = getHostName();
    const attempts = [
      {
        path: "/api/students/login",
        toPayload: (data) => ({ userType: USER_TYPES.STUDENT, token: data.token, student: data.student }),
        success: loginStudentSuccess,
      },
      {
        path: "/api/guests/login",
        toPayload: (data) => ({ userType: USER_TYPES.GUEST, token: data.token, guest: data.guest }),
        success: loginGuestSuccess,
      },
      {
        path: "/api/admin/login",
        toPayload: (data) => ({ userType: USER_TYPES.ADMIN, token: data.token }),
        success: loginAdminSuccess,
      },
    ];
    let lastError;
    for (const attempt of attempts) {
      try {
        const { data } = await axios.post(backendHostName + attempt.path, loginData, config);
        const payload = attempt.toPayload(data);
        dispatch(attempt.success(payload));
        localStorage.setItem(
          "userLogin",
          JSON.stringify({ userType: payload.userType, token: payload.token })
        );
        return;
      } catch (err) {
        lastError = err;
      }
    }
    dispatch(loginStudentFail(lastError ? lastError.message : "Login failed"));
  };
}

export function logoutAction(guestLoginData) {
  return async function logoutActionThunk(dispatch, getState) {
    dispatch(logout());
  }
}
