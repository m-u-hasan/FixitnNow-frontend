"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Users, Wrench } from "lucide-react";
import { FiltersBar, type FilterTextValues } from "@/components/services/FiltersBar";
import { ResultsSkeleton } from "@/components/services/ResultsSkeleton";
import { ServiceCard } from "@/components/services/ServiceCard";
import { TechnicianCard } from "@/components/services/TechnicianCard";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Pagination } from "@/components/ui/Pagination";
import { getCategories } from "@/lib/api/categories";
import { getServices } from "@/lib/api/services";
import { getTechnicians } from "@/lib/api/technicians";
import { getErrorMessage } from "@/lib/get-error-message";
import { queryKeys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import type {
  ServiceFilters,
  TechnicianFilters,
  TechnicianListItem,
} from "@/types";

const PAGE_SIZE = 9;
// Technicians are fetched in one batch (the API cannot sort by averageRating),
// then filtered/sorted/paginated in the browser. 60 covers the small dataset.
const TECHNICIAN_BATCH = 60;

type Tab = "services" | "technicians";

function toPositiveNumber(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

// URL-synced browsing screen for /services. Every filter change updates the
// query string so links can be shared and the back button works.
export function ServicesBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const tab: Tab =
    searchParams.get("tab") === "technicians" ? "technicians" : "services";
  const urlSearch = searchParams.get("search") ?? "";
  const urlLocation = searchParams.get("location") ?? "";
  const urlMinPrice = searchParams.get("minPrice") ?? "";
  const urlMaxPrice = searchParams.get("maxPrice") ?? "";
  const categoryId = searchParams.get("categoryId") ?? "";
  const minRating = searchParams.get("minRating") ?? "";
  const sort = searchParams.get("sort") ?? (tab === "services" ? "newest" : "rating");
  const pageParam = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1;

  // Local text inputs (debounced before they touch the URL).
  const [text, setText] = useState<FilterTextValues>({
    search: urlSearch,
    location: urlLocation,
    minPrice: urlMinPrice,
    maxPrice: urlMaxPrice,
  });

  // Keep inputs in sync when the URL changes (back button, category links).
  // Adjusting state during render is the recommended React pattern when a
  // value depends on props/URL state, unlike calling setState in an effect.
  const urlSnapshot = `${urlSearch}|${urlLocation}|${urlMinPrice}|${urlMaxPrice}`;
  const [prevUrlSnapshot, setPrevUrlSnapshot] = useState(urlSnapshot);
  if (prevUrlSnapshot !== urlSnapshot) {
    setPrevUrlSnapshot(urlSnapshot);
    setText({
      search: urlSearch,
      location: urlLocation,
      minPrice: urlMinPrice,
      maxPrice: urlMaxPrice,
    });
  }

  const updateParams = useCallback(
    (patch: Record<string, string | undefined>, keepPage = false) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined || value === "") params.delete(key);
        else params.set(key, value);
      }
      if (!keepPage) params.delete("page");

      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  // Debounce the four text inputs together so typing stays snappy.
  useEffect(() => {
    if (
      text.search === urlSearch &&
      text.location === urlLocation &&
      text.minPrice === urlMinPrice &&
      text.maxPrice === urlMaxPrice
    ) {
      return;
    }

    const timeout = window.setTimeout(() => {
      updateParams({
        search: text.search.trim() || undefined,
        location: text.location.trim() || undefined,
        minPrice: toPositiveNumber(text.minPrice)?.toString(),
        maxPrice: toPositiveNumber(text.maxPrice)?.toString(),
      });
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [
    text,
    urlSearch,
    urlLocation,
    urlMinPrice,
    urlMaxPrice,
    updateParams,
  ]);

  const categoriesQuery = useQuery({
    queryKey: queryKeys.categories,
    queryFn: getCategories,
    staleTime: 5 * 60_000,
  });

  const serviceFilters: ServiceFilters = useMemo(
    () => ({
      search: urlSearch || undefined,
      categoryId: categoryId || undefined,
      location: urlLocation || undefined,
      minPrice: toPositiveNumber(urlMinPrice),
      maxPrice: toPositiveNumber(urlMaxPrice),
      page,
      limit: PAGE_SIZE,
      sortBy: sort === "price-asc" || sort === "price-desc" ? "price" : "createdAt",
      sortOrder: sort === "price-asc" ? "asc" : "desc",
    }),
    [urlSearch, categoryId, urlLocation, urlMinPrice, urlMaxPrice, page, sort],
  );

  const technicianFilters: TechnicianFilters = useMemo(
    () => ({
      search: urlSearch || undefined,
      categoryId: categoryId || undefined,
      location: urlLocation || undefined,
      minPrice: toPositiveNumber(urlMinPrice),
      maxPrice: toPositiveNumber(urlMaxPrice),
      page: 1,
      limit: TECHNICIAN_BATCH,
    }),
    [urlSearch, categoryId, urlLocation, urlMinPrice, urlMaxPrice],
  );

  const servicesQuery = useQuery({
    queryKey: queryKeys.services(serviceFilters),
    queryFn: () => getServices(serviceFilters),
    placeholderData: keepPreviousData,
    enabled: tab === "services",
  });

  const techniciansQuery = useQuery({
    queryKey: queryKeys.technicians(technicianFilters),
    queryFn: () => getTechnicians(technicianFilters),
    placeholderData: keepPreviousData,
    enabled: tab === "technicians",
  });

  // Client-side rating filter + sort + pagination for technicians.
  const technicianResults = useMemo(() => {
    const ratingFloor = Number(minRating);
    let list: TechnicianListItem[] = techniciansQuery.data?.data ?? [];

    if (Number.isFinite(ratingFloor) && ratingFloor > 0) {
      list = list.filter((technician) => technician.averageRating >= ratingFloor);
    }

    list = [...list].sort((a, b) =>
      sort === "newest"
        ? new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        : b.averageRating - a.averageRating,
    );

    const total = list.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * PAGE_SIZE;

    return {
      items: list.slice(start, start + PAGE_SIZE),
      total,
      totalPages,
      page: safePage,
      from: total === 0 ? 0 : start + 1,
      to: Math.min(start + PAGE_SIZE, total),
    };
  }, [techniciansQuery.data, minRating, sort, page]);

  const activeQuery = tab === "services" ? servicesQuery : techniciansQuery;
  const isPending = activeQuery.isPending;
  const isError = activeQuery.isError;
  const error = activeQuery.error;

  const hasActiveFilters = Boolean(
    urlSearch ||
      categoryId ||
      urlLocation ||
      urlMinPrice ||
      urlMaxPrice ||
      (tab === "technicians" && minRating),
  );

  function handleSelectChange(name: string, value: string) {
    if (name === "sort") {
      const defaultSort = tab === "services" ? "newest" : "rating";
      updateParams({ sort: value === defaultSort ? undefined : value });
      return;
    }
    updateParams({ [name]: value || undefined });
  }

  function handleTabChange(nextTab: Tab) {
    if (nextTab === tab) return;
    setText({ search: "", location: "", minPrice: "", maxPrice: "" });
    const params = new URLSearchParams();
    if (nextTab === "technicians") params.set("tab", "technicians");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function clearFilters() {
    setText({ search: "", location: "", minPrice: "", maxPrice: "" });
    const params = new URLSearchParams();
    if (tab === "technicians") params.set("tab", "technicians");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  function goToPage(nextPage: number) {
    updateParams(
      { page: nextPage <= 1 ? undefined : String(nextPage) },
      true,
    );
  }

  const servicesMeta = servicesQuery.data?.meta;
  const serviceItems = servicesQuery.data?.data ?? [];
  const serviceTotal = servicesMeta?.total ?? 0;
  const serviceTotalPages = servicesMeta?.totalPages ?? 1;
  const serviceFrom =
    serviceTotal === 0 || serviceItems.length === 0
      ? 0
      : (servicesMeta?.page ?? page) * PAGE_SIZE - PAGE_SIZE + 1;
  const serviceTo =
    serviceTotal === 0 || serviceItems.length === 0
      ? 0
      : serviceFrom + serviceItems.length - 1;

  const summary =
    tab === "services"
      ? `${serviceFrom}–${serviceTo} of ${serviceTotal} ${serviceTotal === 1 ? "service" : "services"}`
      : technicianResults.total === 0
        ? "0 technicians"
        : `${technicianResults.from}–${technicianResults.to} of ${technicianResults.total} ${technicianResults.total === 1 ? "technician" : "technicians"}`;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-4xl leading-tight text-ink sm:text-5xl">
          Browse FixItNow
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          Find a service or a technician, then narrow the list with the filters.
          Links update as you go, so you can share exactly what you see.
        </p>
      </div>

      {/* Tabs switch between services and technicians without losing the URL pattern */}
      <div className="mt-6 inline-flex rounded-lg border border-accent-line bg-accent-soft p-1" role="tablist" aria-label="Browse type">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "services"}
          onClick={() => handleTabChange("services")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
            tab === "services"
              ? "bg-accent text-white"
              : "text-accent hover:bg-accent-soft-hover",
          )}
        >
          <Wrench className="h-4 w-4" aria-hidden="true" />
          Services
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "technicians"}
          onClick={() => handleTabChange("technicians")}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-medium transition-colors",
            tab === "technicians"
              ? "bg-accent text-white"
              : "text-accent hover:bg-accent-soft-hover",
          )}
        >
          <Users className="h-4 w-4" aria-hidden="true" />
          Technicians
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <FiltersBar
          tab={tab}
          categories={categoriesQuery.data ?? []}
          categoriesLoading={categoriesQuery.isLoading}
          categoryId={categoryId}
          minRating={minRating}
          sort={sort}
          text={text}
          hasActiveFilters={hasActiveFilters}
          onTextChange={setText}
          onSelectChange={handleSelectChange}
          onClear={clearFilters}
        />

        <section aria-live="polite" className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted">{isPending ? "Loading results…" : summary}</p>
            {activeQuery.isFetching && !isPending ? (
              <span className="text-xs text-muted">Updating…</span>
            ) : null}
          </div>

          {isPending ? <ResultsSkeleton /> : null}

          {isError ? (
            <ErrorState
              title="We couldn't load the results"
              message={getErrorMessage(
                error,
                "Check your connection and try again.",
              )}
              onRetry={() => activeQuery.refetch()}
            />
          ) : null}

          {!isPending && !isError && tab === "services" ? (
            serviceItems.length > 0 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {serviceItems.map((service, index) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      priority={index < 6}
                    />
                  ))}
                </div>
                <div className="mt-6">
                  <Pagination
                    page={servicesMeta?.page ?? page}
                    totalPages={serviceTotalPages}
                    onPageChange={goToPage}
                  />
                </div>
              </>
            ) : (
              <EmptyState
                title="No services match these filters"
                description="Try a different category, widen the price range or clear the filters to see everything."
                action={
                  hasActiveFilters ? (
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : undefined
                }
              />
            )
          ) : null}

          {!isPending && !isError && tab === "technicians" ? (
            technicianResults.items.length > 0 ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {technicianResults.items.map((technician) => (
                    <TechnicianCard key={technician.id} technician={technician} />
                  ))}
                </div>
                <div className="mt-6">
                  <Pagination
                    page={technicianResults.page}
                    totalPages={technicianResults.totalPages}
                    onPageChange={goToPage}
                  />
                </div>
              </>
            ) : (
              <EmptyState
                title="No technicians match these filters"
                description="Try a lower minimum rating, another location or clear the filters to meet everyone."
                action={
                  hasActiveFilters ? (
                    <Button variant="secondary" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  ) : undefined
                }
              />
            )
          ) : null}
        </section>
      </div>
    </div>
  );
}
