import { useEffect, useState } from "react";
import AppRouter from "./router";
import LoadingPage from "./pages/common/loading/page";
import { services } from "./services";
import { useDispatch } from "react-redux";
import { loginFailure, loginSuccess } from "./store";
import { fetchSignedInUser, isRejectedToken, isRenewalDue } from "./services/restore-session/restore-session";
import { utils } from "./utils";
import i18n from "./i18n";

const TOKEN_KEY = "rentwintoken";

const renewSession = async (token) => {
  if (!isRenewalDue(token)) return;
  try {
    const { token: renewed } = await services.user.renewSession();
    // Signed out (or in again) meanwhile: leave what is stored alone.
    if (renewed && services.encryptedLocalStorage.getItem(TOKEN_KEY) === token) {
      services.encryptedLocalStorage.setItem(TOKEN_KEY, renewed);
    }
  } catch {
    // The current token still works; the next visit tries again.
  }
};

const App = () => {
  const [loading, setLoading] = useState(
    !!services.encryptedLocalStorage.getItem(TOKEN_KEY)
  );
  const dispatch = useDispatch();

  const loadData = async () => {
    try {
      const token = services.encryptedLocalStorage.getItem(TOKEN_KEY);

      if (token) {
        const userData = await fetchSignedInUser(services.user.getUser);
        dispatch(loginSuccess(userData));
        renewSession(token);
      }
    } catch (error) {
      if (isRejectedToken(error)) {
        dispatch(loginFailure());
      } else {
        // Keep the token: reloading once the server answers signs them back in.
        utils.functions.swalToast(i18n.t("common:session.unreachable"), "warning");
      }
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <>
      {
        loading ? <LoadingPage /> : <AppRouter />
      }
    </>
  )
}

export default App
