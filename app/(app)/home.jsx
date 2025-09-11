import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Button, FlatList, Text, View } from "react-native";
import * as api from "../../src/services/mockApi";
import { useSession } from "../../src/state/session";

export default function Home() {
  const { user, logout } = useSession();
  const router = useRouter();
  const [balance, setBalance] = useState(0);
  const [recent, setRecent] = useState([]);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    if (!user) return;
    const w = await api.getWallet(user.id);
    setBalance(w.balanceStars || 0);
    const l = await api.getLedger(user.id);
    setRecent(l);
  };

  useEffect(() => {
    load();
  }, [user]);

  const simulateScan = async () => {
    if (!user) return;
    setBusy(true);
    const res = await api.postScan({ uid: user.id, amount: 150 }); // pretend ₱150
    await load();
    setBusy(false);
    alert(`+${res.starsAwarded} stars! New balance: ${res.newBalance}`);
  };

  return (
    <View style={{ flex: 1, padding: 20, gap: 12 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}>
        <Text style={{ fontSize: 22, fontWeight: "800" }}>
          Good day, {user?.name || "Guest"}
        </Text>
        <Button
          title="Logout"
          onPress={async () => {
            await logout();
            router.replace("/login");
          }}
        />
      </View>

      <View
        style={{
          marginTop: 12,
          padding: 20,
          borderWidth: 1,
          borderRadius: 16,
        }}>
        <Text style={{ fontSize: 32, fontWeight: "800" }}>{balance} ⭐</Text>
        <Text style={{ opacity: 0.7 }}>Stars balance</Text>
      </View>

      <Button
        title={busy ? "Posting..." : "Simulate scan (+stars)"}
        onPress={simulateScan}
        disabled={busy}
      />

      <Text style={{ marginTop: 20, fontWeight: "700" }}>Recent activity</Text>
      <FlatList
        data={recent}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={{ paddingVertical: 8, borderBottomWidth: 0.5 }}>
            <Text>
              {item.type === "earn" ? "+" : "-"}
              {item.amount} • {item.source}
            </Text>
            <Text style={{ opacity: 0.6, fontSize: 12 }}>
              {new Date(item.createdAt).toLocaleString()}
            </Text>
          </View>
        )}
      />
    </View>
  );
}
