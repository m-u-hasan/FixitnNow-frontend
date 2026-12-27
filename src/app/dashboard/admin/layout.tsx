import { DashboardLayout } from "@/components/layout/DashboardLayout";

const TABS = [
  { href: "/dashboard/admin", label: "Overview", exact: true },
  { href: "/dashboard/admin/users", label: "Users" },
  { href: "/dashboard/admin/categories", label: "Categories" },
  { href: "/dashboard/admin/bookings", label: "Bookings" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout role="ADMIN" eyebrow="Admin dashboard" tabs={TABS}>
      {children}
    </DashboardLayout>
  );
}
