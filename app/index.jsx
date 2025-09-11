import { Redirect } from "expo-router";
import { useSession } from "../src/state/session";

export default function Index() {
  const { user, ready } = useSession();
  if (!ready) return null;
  return <Redirect href={user ? "/home" : "/login"} />;
}
