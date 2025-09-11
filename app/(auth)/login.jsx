import AsyncStorage from "@react-native-async-storage/async-storage";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { useSession } from "../../src/state/session";

export default function Login() {
  const { login } = useSession();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const onLogin = async () => {
    setBusy(true);
    setErr(null);
    try {
      await login(email, pw);
      router.replace("/home");
    } catch (e) {
      setErr(e.message || "Login failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ padding: 20, gap: 12, marginTop: 80 }}>
      <Text style={{ fontSize: 28, fontWeight: "800" }}>Star Demo</Text>
      <TextInput
        placeholder="Email"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />
      <TextInput
        placeholder="Password"
        secureTextEntry
        value={pw}
        onChangeText={setPw}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />
      {err ? <Text style={{ color: "red" }}>{err}</Text> : null}
      <Button
        title={busy ? "Logging in..." : "Log in"}
        onPress={onLogin}
        disabled={busy}
      />
      <Link href="/register" style={{ marginTop: 8 }}>
        Create an account
      </Link>
      <Button
        title="Reset demo storage"
        onPress={async () => {
          await AsyncStorage.multiRemove([
            "demo_users",
            "demo_wallets",
            "demo_ledgers",
            "demo_offers",
            "demo_auth",
          ]);
          alert("Demo storage cleared. Restart the app.");
        }}
      />
    </View>
  );
}
