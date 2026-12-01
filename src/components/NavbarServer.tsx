import { Suspense } from "react";
import { getSessionUserId } from "@/lib/auth";
import { getProfileById } from "@/lib/store";
import { NavbarClient } from "./NavbarClient";

async function NavbarWithSession() {
  const userId = await getSessionUserId();
  const user = userId ? getProfileById(userId) : null;
  return <NavbarClient user={user} />;
}

export function NavbarServer() {
  return (
    <Suspense fallback={<NavbarClient user={null} />}>
      <NavbarWithSession />
    </Suspense>
  );
}
