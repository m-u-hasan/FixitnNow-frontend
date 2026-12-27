import { DashboardLayout } from "@/components/layout/DashboardLayout";

const TABS = [
  { href: "/dashboard/customer", label: "Overview", exact: true },
  { href: "/dashboard/customer/bookings", label: "Bookings" },
  { href: "/dashboard/customer/payments", label: "Payments" },
  { href: "/dashboard/customer/profile", label: "Profile" },
];

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout role="CUSTOMER" eyebrow="Customer dashboard" tabs={TABS}>
      {children}
    </DashboardLayout>
  );
}
