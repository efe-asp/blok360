import { api, connectAuthenticated, setApiToken, startDemo } from "./api";
import type { AuthResponseDto, AuthUserDto, UserProfileDto } from "@/types/apartment";
/** The ASP.NET API owns account creation, JWT verification, profile persistence and roles. */
export async function signIn(email: string, password: string): Promise<AuthUserDto> {
  const { data } = await api.post<AuthResponseDto>("/auth/login", { email, password });
  setApiToken(data.accessToken);
  try {
    const user = (await api.get<AuthUserDto>("/auth/me")).data;
    if (user.role !== "Admin" && user.role !== "Resident") throw new Error("Geçersiz hesap rolü.");
    await connectAuthenticated(user.role);
    return user;
  } catch (error) {
    startDemo();
    throw error;
  }
}
export async function saveProfile(
  profile: Pick<UserProfileDto, "displayName" | "username" | "reducedMotion">,
) {
  return (await api.put<UserProfileDto>("/profiles/me", profile)).data;
}
export async function signOut(isDemo: boolean) {
  try {
    if (!isDemo) await api.post("/auth/logout");
  } finally {
    startDemo();
  }
}
