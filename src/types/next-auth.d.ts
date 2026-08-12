import type { DefaultSession } from "next-auth";

// Sessiyaga qo'shimcha maydonlar: id, telefon, avatar
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      phone: string;
      avatar: string;
    } & DefaultSession["user"];
  }

  interface User {
    phone: string;
    avatar: string;
  }
}
