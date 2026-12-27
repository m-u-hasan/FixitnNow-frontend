"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DialogContent } from "@/components/ui/Dialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Input } from "@/components/ui/Input";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAdminUsers, updateAdminUserStatus } from "@/lib/api/admin";
import { formatDate } from "@/lib/format";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { activeStatusMeta, roleMeta } from "@/lib/status";
import { useAuthStore } from "@/store/auth-store";
import type { ActiveStatus, Role, User } from "@/types";

const PAGE_SIZE = 10;
const ROLE_FILTERS: ("ALL" | Role)[] = ["ALL", "CUSTOMER", "TECHNICIAN", "ADMIN"];

// Admin user management: search, filter by role, paginate on the client and
// block/unblock accounts with a confirmation dialog.
export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const currentUser = useAuthStore((state) => state.user);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | Role>("ALL");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<User | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const usersQuery = useQuery({
    queryKey: queryKeys.adminUsers(),
    queryFn: () => getAdminUsers(),
  });

  const mutation = useMutation({
    mutationFn: ({
      userId,
      activeStatus,
    }: {
      userId: string;
      activeStatus: ActiveStatus;
    }) => updateAdminUserStatus(userId, activeStatus),
    onSuccess: (_user, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      toast.success(
        variables.activeStatus === "BLOCKED"
          ? "User blocked. They can no longer sign in."
          : "User unblocked. They can sign in again.",
      );
      setActionError(null);
      setTarget(null);
    },
    onError: (error) => {
      const message = getErrorMessage(
        error,
        "We couldn't update this user. Please try again.",
      );
      setActionError(message);
      toast.error(message);
    },
  });

  const users = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users
      .filter((user) => roleFilter === "ALL" || user.role === roleFilter)
      .filter(
        (user) =>
          !term ||
          user.name.toLowerCase().includes(term) ||
          user.email.toLowerCase().includes(term),
      )
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [users, search, roleFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * PAGE_SIZE;
  const paginated = filtered.slice(start, start + PAGE_SIZE);
  const filtersActive = Boolean(search.trim()) || roleFilter !== "ALL";

  function clearFilters() {
    setSearch("");
    setRoleFilter("ALL");
    setPage(1);
  }

  function openAction(user: User) {
    setActionError(null);
    setTarget(user);
  }

  const blocking = target?.activeStatus === "ACTIVE";

  return (
    <div>
      <PageHeader
        title="Users"
        description="All customer, technician and admin accounts. Block an account to stop it from signing in."
      />

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative sm:max-w-xs sm:flex-1">
          <label htmlFor="admin-user-search" className="sr-only">
            Search users
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            id="admin-user-search"
            type="search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email"
            className="pl-9"
          />
        </div>

        <div className="sm:w-48">
          <label htmlFor="admin-user-role" className="sr-only">
            Filter by role
          </label>
          <Select
            id="admin-user-role"
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value as "ALL" | Role);
              setPage(1);
            }}
          >
            {ROLE_FILTERS.map((role) => (
              <option key={role} value={role}>
                {role === "ALL" ? "All roles" : roleMeta[role].label}
              </option>
            ))}
          </Select>
        </div>

        <p className="text-xs text-muted sm:ml-auto">
          {filtered.length} {filtered.length === 1 ? "user" : "users"}
        </p>
      </div>

      <div className="mt-4">
        {usersQuery.isPending ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-[10px]" />
            ))}
          </div>
        ) : null}

        {usersQuery.isError ? (
          <ErrorState
            title="We couldn't load users"
            message={getErrorMessage(
              usersQuery.error,
              "Check your connection and try again.",
            )}
            onRetry={() => usersQuery.refetch()}
          />
        ) : null}

        {!usersQuery.isPending && !usersQuery.isError ? (
          paginated.length === 0 ? (
            <EmptyState
              title="No users match these filters"
              description="Try a different role or clear the search to see everyone."
              action={
                filtersActive ? (
                  <Button variant="secondary" onClick={clearFilters}>
                    Clear filters
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              {/* Table for wider screens */}
              <div className="hidden overflow-hidden rounded-[10px] border border-line bg-surface md:block">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-[#fbfaf7] text-xs uppercase tracking-[0.08em] text-muted">
                    <tr>
                      <th className="px-4 py-3 font-medium">User</th>
                      <th className="px-4 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Joined</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {paginated.map((user) => {
                      const isSelf = user.id === currentUser?.id;
                      return (
                        <tr key={user.id}>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <Avatar name={user.name} size="sm" />
                              <div className="min-w-0">
                                <p className="truncate font-medium text-ink">
                                  {user.name}
                                  {isSelf ? (
                                    <span className="ml-2 text-xs font-normal text-muted">
                                      (you)
                                    </span>
                                  ) : null}
                                </p>
                                <p className="truncate text-xs text-muted">
                                  {user.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={roleMeta[user.role].className}>
                              {roleMeta[user.role].label}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {formatDate(user.createdAt)}
                          </td>
                          <td className="px-4 py-3">
                            <Badge className={activeStatusMeta[user.activeStatus].className}>
                              {activeStatusMeta[user.activeStatus].label}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-right">
                            {isSelf ? (
                              <span className="text-xs text-muted">
                                Current account
                              </span>
                            ) : user.activeStatus === "ACTIVE" ? (
                              <Button
                                variant="secondary"
                                size="sm"
                                className="text-[#9a2b21] hover:border-[#e2c4c0] hover:bg-[#fbeae8]"
                                onClick={() => openAction(user)}
                              >
                                Block
                              </Button>
                            ) : (
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => openAction(user)}
                              >
                                Unblock
                              </Button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Cards for phones */}
              <div className="space-y-3 md:hidden">
                {paginated.map((user) => {
                  const isSelf = user.id === currentUser?.id;
                  return (
                    <Card key={user.id} className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar name={user.name} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-ink">
                            {user.name}
                            {isSelf ? (
                              <span className="ml-2 text-xs font-normal text-muted">
                                (you)
                              </span>
                            ) : null}
                          </p>
                          <p className="truncate text-xs text-muted">{user.email}</p>
                        </div>
                        <Badge className={activeStatusMeta[user.activeStatus].className}>
                          {activeStatusMeta[user.activeStatus].label}
                        </Badge>
                      </div>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
                        <div className="flex items-center gap-2">
                          <Badge className={roleMeta[user.role].className}>
                            {roleMeta[user.role].label}
                          </Badge>
                          <span className="text-xs text-muted">
                            Joined {formatDate(user.createdAt)}
                          </span>
                        </div>
                        {isSelf ? (
                          <span className="text-xs text-muted">Current account</span>
                        ) : user.activeStatus === "ACTIVE" ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            className="text-[#9a2b21] hover:border-[#e2c4c0] hover:bg-[#fbeae8]"
                            onClick={() => openAction(user)}
                          >
                            Block
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => openAction(user)}
                          >
                            Unblock
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>

              <div className="mt-5">
                <Pagination
                  page={safePage}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </>
          )
        ) : null}
      </div>

      <DialogContent
        open={target !== null}
        onOpenChange={(open) => {
          if (!open) {
            setTarget(null);
            setActionError(null);
          }
        }}
        title={blocking ? "Block this user?" : "Unblock this user?"}
        description={
          target
            ? blocking
              ? `${target.name} won't be able to sign in or use FixItNow until you unblock the account.`
              : `${target.name} will be able to sign in and use FixItNow again.`
            : undefined
        }
      >
        {actionError ? (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-[#f1cbc7] bg-[#fdf6f5] px-3.5 py-2.5 text-sm text-[#7a1b14]"
          >
            {actionError}
          </div>
        ) : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button
            variant="secondary"
            onClick={() => {
              setTarget(null);
              setActionError(null);
            }}
            disabled={mutation.isPending}
          >
            Keep as is
          </Button>
          <Button
            variant={blocking ? "danger" : "primary"}
            loading={mutation.isPending}
            onClick={() => {
              if (!target) return;
              setActionError(null);
              mutation.mutate({
                userId: target.id,
                activeStatus: blocking ? "BLOCKED" : "ACTIVE",
              });
            }}
          >
            {blocking ? "Yes, block user" : "Yes, unblock user"}
          </Button>
        </div>
      </DialogContent>
    </div>
  );
}
