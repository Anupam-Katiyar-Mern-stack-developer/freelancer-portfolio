export const logoutAdmin = () => dispatch => {
  sessionStorage.removeItem("anukode_admin_token");
  sessionStorage.removeItem("anukode_admin");
  dispatch({ type: "auth/loggedOut" });
};
