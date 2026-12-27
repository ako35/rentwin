// Signs the visitor back in from the stored token when the site opens.

const RETRY_DELAYS_MS = [1000, 3000];
const RENEW_AFTER_SECONDS = 24 * 60 * 60;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const isRejectedToken = (error) => error?.response?.status === 401;

// Only a 401 means the token is no longer good. A dropped connection or a
// server error says nothing about it, so those are tried again.
export const fetchSignedInUser = async (getUser, delays = RETRY_DELAYS_MS) => {
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await getUser();
    } catch (error) {
      if (isRejectedToken(error) || attempt >= delays.length) throw error;
      await wait(delays[attempt]);
    }
  }
};

// "Beni hatırla" tokens (rem) are swapped for a fresh one at most once a day.
export const isRenewalDue = (token, nowSeconds = Date.now() / 1000) => {
  try {
    const body = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { rem, iat } = JSON.parse(atob(body));
    return rem === true && nowSeconds - iat > RENEW_AFTER_SECONDS;
  } catch {
    return false;
  }
};
