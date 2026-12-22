import type { Metadata } from "next";
import { AdminApp } from "./AdminApp";

// /admin: the private enquiries dashboard. The page itself is public HTML; every enquiry it shows is fetched after
// signing in, and the database only hands enquiries to users listed in public.admins (Row Level Security).
export const metadata: Metadata = {
  title: "Admin · Enquiries",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
