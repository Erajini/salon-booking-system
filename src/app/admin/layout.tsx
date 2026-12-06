import type { Metadata } from "next";
import {getSessionUser} from "@/lib/auth";
import AdminSidebar from "./AdminSidebar";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser(); // middleware already guarantees admin in here
  return (
    <div className="min-h-screen bg-white lg:flex">
      <AdminSidebar name={user?.name ?? "Admin"} />
      <div className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">{children}</div>
    </div>
  );
}
