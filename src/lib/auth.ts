import { cookies } from "next/headers";

const cookieName = "aniq_admin";
const cookieValue = "signed-in";
const useSecureCookie = Boolean(process.env.VERCEL || process.env.COOKIE_SECURE === "true");

export async function isAdminSignedIn() {
  return (await cookies()).get(cookieName)?.value === cookieValue;
}

export async function signInAdmin(password: string) {
  const adminPassword = process.env.ADMIN_PASSWORD ?? "aniq-admin";

  if (password !== adminPassword) {
    return false;
  }

  (await cookies()).set(cookieName, cookieValue, {
    httpOnly: true,
    sameSite: "lax",
    secure: useSecureCookie,
    maxAge: 60 * 60 * 8,
    path: "/",
  });

  return true;
}

export async function signOutAdmin() {
  (await cookies()).delete(cookieName);
}
