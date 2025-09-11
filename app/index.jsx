import { Redirect } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { useSession } from "../src/state/session";

function Loading() {
  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
      }}>
      <ActivityIndicator />
      <Text>Starting…</Text>
    </View>
  );
}

export default function Index() {
  const { user, ready } = useSession();
  if (!ready) return <Loading />;
  return <Redirect href={user ? "/home" : "/login"} />;
}
