import axios from "axios";

const client = axios.create({
  baseURL: "/api/v1",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

let refreshRequest;

/** Create an account and start an authenticated session. */
export async function registerAccount(input) {
  const { data } = await client.post("/auth/register", input);
  return data.data;
}

/** Sign in with an email and password. */
export async function loginAccount(input) {
  const { data } = await client.post("/auth/login", input);
  return data.data;
}

/** Rotate the refresh token and restore a session after a page reload. */
export function refreshSession() {
  if (!refreshRequest) {
    refreshRequest = client
      .post("/auth/refresh")
      .then(({ data }) => data.data)
      .finally(() => {
        refreshRequest = undefined;
      });
  }
  return refreshRequest;
}

/** Retrieve the current user's profile using an access token. */
export async function fetchCurrentUser(accessToken) {
  const { data } = await client.get("/auth/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return data.data.user;
}

/** End the current session and invalidate its refresh cookie. */
export async function logoutAccount() {
  const { data } = await client.post("/auth/logout");
  return data;
}

/** Extract a readable message from a standard API error response. */
export function getApiErrorMessage(error) {
  return error.response?.data?.message || "Something went wrong. Please try again.";
}
