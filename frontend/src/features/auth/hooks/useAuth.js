import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchCurrentUser,
  getApiErrorMessage,
  loginAccount,
  logoutAccount,
  refreshSession,
  registerAccount,
} from "../api/authApi.js";
import {
  sessionAuthenticated,
  sessionChecking,
  sessionEnded,
  sessionFailed,
} from "../state/authSlice.js";

/** Expose authentication state and API-backed session actions to UI components. */
export function useAuth() {
  const dispatch = useDispatch();
  const { user, accessToken, status, error } = useSelector((state) => state.auth);

  const authenticate = useCallback(async (action, input) => {
    dispatch(sessionChecking());
    try {
      const session = await action(input);
      dispatch(sessionAuthenticated(session));
      return true;
    } catch (requestError) {
      dispatch(sessionFailed(getApiErrorMessage(requestError)));
      return false;
    }
  }, [dispatch]);

  const login = useCallback((input) => authenticate(loginAccount, input), [authenticate]);
  const register = useCallback((input) => authenticate(registerAccount, input), [authenticate]);

  const restoreSession = useCallback(async () => {
    dispatch(sessionChecking());
    try {
      const session = await refreshSession();
      const currentUser = await fetchCurrentUser(session.accessToken);
      dispatch(sessionAuthenticated({ ...session, user: currentUser }));
    } catch (requestError) {
      const expectedUnauthenticated = requestError.response?.status === 401;
      dispatch(sessionFailed(expectedUnauthenticated ? null : getApiErrorMessage(requestError)));
    }
  }, [dispatch]);

  const logout = useCallback(async () => {
    try {
      await logoutAccount();
      dispatch(sessionEnded());
      return true;
    } catch (requestError) {
      dispatch(sessionFailed(getApiErrorMessage(requestError)));
      return false;
    }
  }, [dispatch]);

  return { user, accessToken, status, error, login, register, logout, restoreSession };
}
