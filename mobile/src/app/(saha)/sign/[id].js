import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import { createSignSession } from "../../../api/client";
import { COLORS } from "../../../constants/theme";
import { apiError } from "../../../utils/admin";

// Müşteri imzası: the web page rentwin.com.tr/imza (same documents as the
// office's print screen) in a WebView, opened with a 30-minute session from
// the backend. The page posts { type: "signed" } after each document and
// { type: "close" } from its "Bitti" button. Needs an internet connection.
export default function SignScreen() {
  const { id: contractId } = useLocalSearchParams();
  const [url, setUrl] = useState(null);
  const [error, setError] = useState(null);
  const [pageFailed, setPageFailed] = useState(false);

  // Each attempt asks for a fresh session; "Tekrar dene" bumps it.
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    createSignSession(contractId)
      .then((session) => alive && setUrl(session.url))
      .catch((err) => alive && setError(apiError(err, "İmza ekranı açılamadı.")));
    return () => {
      alive = false;
    };
  }, [contractId, attempt]);

  const retry = () => {
    setError(null);
    setPageFailed(false);
    setUrl(null);
    setAttempt((n) => n + 1);
  };

  const onMessage = (event) => {
    let msg = null;
    try {
      msg = JSON.parse(event.nativeEvent.data);
    } catch {
      return;
    }
    if (msg?.type === "close") router.back();
  };

  if (error || pageFailed) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Müşteri İmzası" }} />
        <Text style={styles.error}>{error || "Sayfa yüklenemedi. İnternet bağlantısını kontrol edin."}</Text>
        <Pressable onPress={retry} style={styles.retry} accessibilityRole="button">
          <Text style={styles.retryText}>Tekrar dene</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ title: "Müşteri İmzası" }} />
      {url ? (
        <WebView
          source={{ uri: url }}
          originWhitelist={["https://*"]}
          onMessage={onMessage}
          onError={() => setPageFailed(true)}
          onHttpError={(e) => {
            if (e.nativeEvent.statusCode >= 500) setPageFailed(true);
          }}
          setSupportMultipleWindows={false}
          startInLoadingState
          renderLoading={() => (
            <View style={styles.center}>
              <ActivityIndicator color={COLORS.green} />
            </View>
          )}
          style={styles.screen}
        />
      ) : (
        <View style={styles.center}>
          <ActivityIndicator color={COLORS.green} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.canvas },
  center: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center", padding: 24, backgroundColor: COLORS.canvas },
  error: { color: COLORS.red, fontSize: 14, textAlign: "center", marginBottom: 14 },
  retry: { backgroundColor: COLORS.green, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 11 },
  retryText: { color: "#fff", fontWeight: "800" },
});
