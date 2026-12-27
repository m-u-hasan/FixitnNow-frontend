"use client";

import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Category } from "@/types";

export type FilterTextValues = {
  search: string;
  location: string;
  minPrice: string;
  maxPrice: string;
};

type FiltersBarProps = {
  tab: "services" | "technicians";
  categories: Category[];
  categoriesLoading?: boolean;
  categoryId: string;
  minRating: string;
  sort: string;
  text: FilterTextValues;
  hasActiveFilters: boolean;
  onTextChange: (next: FilterTextValues) => void;
  onSelectChange: (name: string, value: string) => void;
  onClear: () => void;
};

// Shared filter panel for the services and technicians tabs. Text inputs
// are debounced by the parent so typing does not fire a request per key.
export function FiltersBar({
  tab,
  categories,
  categoriesLoading,
  categoryId,
  minRating,
  sort,
  text,
  hasActiveFilters,
  onTextChange,
  onSelectChange,
  onClear,
}: FiltersBarProps) {
  return (
    <aside
      aria-label="Filters"
      className="h-fit rounded-[10px] border border-line bg-surface p-4 lg:sticky lg:top-20"
    >
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-ink">Filters</h2>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-accent hover:text-accent-hover"
          >
            Clear all
          </button>
        ) : null}
      </div>

      <div className="mt-4 space-y-4">
        <Field label="Search" htmlFor="filter-search">
          <Input
            id="filter-search"
            type="search"
            value={text.search}
            onChange={(event) =>
              onTextChange({ ...text, search: event.target.value })
            }
            placeholder={
              tab === "services" ? "Service name or keyword" : "Name or bio"
            }
          />
        </Field>

        <Field label="Category" htmlFor="filter-category">
          <Select
            id="filter-category"
            value={categoryId}
            onChange={(event) => onSelectChange("categoryId", event.target.value)}
            disabled={categoriesLoading}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Location" htmlFor="filter-location">
          <Input
            id="filter-location"
            value={text.location}
            onChange={(event) =>
              onTextChange({ ...text, location: event.target.value })
            }
            placeholder="e.g. Dhaka"
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Min price" htmlFor="filter-min-price">
            <Input
              id="filter-min-price"
              type="number"
              min={0}
              inputMode="numeric"
              value={text.minPrice}
              onChange={(event) =>
                onTextChange({ ...text, minPrice: event.target.value })
              }
              placeholder="0"
            />
          </Field>
          <Field label="Max price" htmlFor="filter-max-price">
            <Input
              id="filter-max-price"
              type="number"
              min={0}
              inputMode="numeric"
              value={text.maxPrice}
              onChange={(event) =>
                onTextChange({ ...text, maxPrice: event.target.value })
              }
              placeholder="Any"
            />
          </Field>
        </div>

        {tab === "technicians" ? (
          <Field label="Minimum rating" htmlFor="filter-rating">
            <Select
              id="filter-rating"
              value={minRating}
              onChange={(event) => onSelectChange("minRating", event.target.value)}
            >
              <option value="">Any rating</option>
              <option value="4">4 stars and up</option>
              <option value="3">3 stars and up</option>
              <option value="2">2 stars and up</option>
              <option value="1">1 star and up</option>
            </Select>
          </Field>
        ) : null}

        <Field label="Sort by" htmlFor="filter-sort">
          <Select
            id="filter-sort"
            value={sort}
            onChange={(event) => onSelectChange("sort", event.target.value)}
          >
            {tab === "services" ? (
              <>
                <option value="newest">Newest first</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </>
            ) : (
              <>
                <option value="rating">Top rated</option>
                <option value="newest">Newest first</option>
              </>
            )}
          </Select>
        </Field>
      </div>
    </aside>
  );
}
