import { DashboardLayout } from "@/components/layout/DashboardLayout";

const TABS = [
  { href: "/dashboard/technician", label: "Overview", exact: true },
  { href: "/dashboard/technician/bookings", label: "Bookings" },
  { href: "/dashboard/technician/services", label: "Services" },
  { href: "/dashboard/technician/availability", label: "Availability" },
  { href: "/dashboard/technician/profile", label: "Profile" },
];

export default function TechnicianLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardLayout role="TECHNICIAN" eyebrow="Technician dashboard" tabs={TABS}>
      {children}
    </DashboardLayout>
  );
}
