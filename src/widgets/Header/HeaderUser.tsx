import LoginBlock from "@/features/Auth/ui/LoginBlock/LoginBlock";
import getCurrentSession from "@/features/Auth/getCurrentSession";
import { cookies } from "next/headers";

const HeaderUser = async () => {
  const currentCookies = (await cookies()).toString();
  const user = (await getCurrentSession(currentCookies))?.user;

  return <LoginBlock user={user} />;
};

export default HeaderUser;
