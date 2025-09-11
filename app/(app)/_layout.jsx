import { Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { useSession } from "../../src/state/session";

export default function AppLayout() {
  const { user, ready } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace("/login");
  }, [ready, user]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
