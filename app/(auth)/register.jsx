import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { useSession } from "../../src/state/session";

export default function Register() {
  const { register } = useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState(null);
  const [busy, setBusy] = useState(false);

  const onRegister = async () => {
    setBusy(true);
    setErr(null);
    try {
      await register(name, email, pw);
      router.replace("/home");
    } catch (e) {
      setErr(e.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={{ padding: 20, gap: 12, marginTop: 80 }}>
      <Text style={{ fontSize: 28, fontWeight: "800" }}>Join Star Demo</Text>
      <TextInput
        placeholder="Full name"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, borderRadius: 10, padding: 12 }}
      />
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
        title={busy ? "Creating..." : "Create account"}
        onPress={onRegister}
        disabled={busy}
      />
      <Link href="/login" style={{ marginTop: 8 }}>
        Back to login
      </Link>
    </View>
  );
}
