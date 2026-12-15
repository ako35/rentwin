import axios from "axios";
import Constants from "expo-constants";
import { getToken, clearSession } from "../auth/session";

export const API_URL = Constants.expoConfig.extra.apiUrl;

// axios.create is axios's documented way to make an instance; the named
// `create` export the lint rule suggests is the same function.
// eslint-disable-next-line import/no-named-as-default-member
const http = axios.create({ baseURL: API_URL });

// AuthContext registers this so a dead token anywhere sends the user back to
// the login screen instead of leaving them on a screen whose requests all fail.
let onSessionExpired = null;
export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

http.interceptors.request.use(async (config) => {
  const token = await getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// A 401 here always means the token's dead (expired 7-day JWT, or revoked) —
// there's no refresh flow, so clear the session and let the caller's own
// try/catch surface a "please log in again" state rather than retrying
// forever against a token that will never start working again.
http.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (error.response?.status === 401) {
      await clearSession();
      onSessionExpired?.();
    }
    return Promise.reject(error);
  }
);

export const login = (email, password) => http.post("/login", { email, password }).then((r) => r.data);

export const getCurrentUser = () => http.get("/user").then((r) => r.data);

// { departures, returns } — rows carry bucket (overdue | today | tomorrow) and
// done; see backend/src/modules/field/field.controller.js.
export const getFieldSchedule = () => http.get("/field/schedule/auth").then((r) => r.data);

// Filo Haritası (GPS takip): tracked vehicles with their latest position.
// Rented vehicles come back with locationHidden and no position (KVKK).
export const getFleetPositions = () => http.get("/telematics/admin/fleet/auth").then((r) => r.data);

export const getFieldContract = (contractId) =>
  http.get(`/field/contracts/${contractId}/auth`).then((r) => r.data);

export const saveReadings = (contractId, { stage, km, fuelEighths }) =>
  http.put(`/field/contracts/${contractId}/readings/auth`, { stage, km, fuelEighths }).then((r) => r.data);

// Close the contract at the car. { km, fuelEighths, preview?, confirmEarly? };
// charges are priced by the backend. preview: true only returns the summary.
export const returnFieldContract = (contractId, body) =>
  http.post(`/field/contracts/${contractId}/return/auth`, body).then((r) => r.data);

// Müşteri imzası: a 30-minute session URL for the web signing page (/imza).
export const createSignSession = (contractId) =>
  http.post(`/field/contracts/${contractId}/sign-session/auth`).then((r) => r.data);

// Photos already uploaded for a contract, with short-lived signed blobUrls.
export const listPhotos = (contractId, stage) =>
  http.get(`/contracts/admin/${contractId}/photos/auth`, { params: { stage } }).then((r) => r.data);

export const requestPhotoUploadUrl = (contractId, { stage, angle, mimeType }) =>
  http
    .post(`/contracts/admin/${contractId}/photos/upload-url/auth`, { stage, angle, mimeType })
    .then((r) => r.data);

export const confirmPhotoUpload = (contractId, payload) =>
  http.post(`/contracts/admin/${contractId}/photos/auth`, payload).then((r) => r.data);

export default http;
