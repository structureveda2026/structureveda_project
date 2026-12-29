import { LayoutGrid, List, Search } from "lucide-react";
import { BLOG_CATEGORIES } from "../constants/blog.constants";

interface BlogFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: string;
  onCategoryChange: (value: string) => void;
  selectedStatus: string;
  onStatusChange: (value: string) => void;
  selectedPostType?: string;
  onPostTypeChange?: (value: string) => void;
  sortBy: string;
  sortOrder: "ASC" | "DESC";
  onSortChange: (field: string, order: "ASC" | "DESC") => void;
  viewMode?: "grid" | "table";
  onViewModeChange?: (mode: "grid" | "table") => void;
}

const control = "block min-h-10 w-full min-w-0 rounded-lg border border-cream-200 bg-white px-3 text-sm text-charcoal-800 focus:border-saffron-500 focus:outline-none focus:ring-2 focus:ring-saffron-200";
const label = "grid min-w-0 gap-1.5 text-sm font-medium text-charcoal-700";
const viewButton = "grid size-10 place-items-center rounded-md focus-visible:outline focus-visible:outline-saffron-600";

export default function BlogFilters({
  searchQuery, onSearchChange, selectedCategory, onCategoryChange, selectedStatus, onStatusChange,
  selectedPostType = "All", onPostTypeChange, sortBy, sortOrder, onSortChange,
  viewMode = "table", onViewModeChange,
}: BlogFiltersProps) {
  const isFiltered = Boolean(searchQuery) || [selectedCategory, selectedStatus, selectedPostType].some((value) => value !== "All");
  return (
    <section aria-label="Article filters" className="space-y-4 rounded-xl border border-cream-200 bg-white p-4">
      <div className="flex flex-wrap items-end gap-3">
        <label className={`${label} min-w-[13rem] flex-1`}>
          Search articles
          <span className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-charcoal-500" />
            <input type="search" placeholder="Title, slug, or author" className={`${control} pl-9`} value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} />
          </span>
        </label>
        <label className={label}>Sort by
          <select className={control} value={`${sortBy}-${sortOrder}`} onChange={(event) => {
            const [field, order] = event.target.value.split("-");
            onSortChange(field, order === "ASC" ? "ASC" : "DESC");
          }}>
            <option value="createdAt-DESC">Newest first</option>
            <option value="createdAt-ASC">Oldest first</option>
            <option value="viewsCount-DESC">Most reads</option>
            <option value="title-ASC">Title A–Z</option>
            <option value="title-DESC">Title Z–A</option>
          </select>
        </label>
        {onViewModeChange && (
          <div role="group" aria-label="Article layout" className="flex rounded-lg border border-cream-200 bg-cream-50">
            <button type="button" aria-label="Table view" aria-pressed={viewMode === "table"} onClick={() => onViewModeChange("table")} className={`${viewButton} ${viewMode === "table" ? "bg-saffron-100 text-saffron-800" : "text-charcoal-600 hover:bg-cream-100"}`}><List aria-hidden="true" className="size-4" /></button>
            <button type="button" aria-label="Grid view" aria-pressed={viewMode === "grid"} onClick={() => onViewModeChange("grid")} className={`${viewButton} ${viewMode === "grid" ? "bg-saffron-100 text-saffron-800" : "text-charcoal-600 hover:bg-cream-100"}`}><LayoutGrid aria-hidden="true" className="size-4" /></button>
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-end gap-3 border-t border-cream-100 pt-3">
        <label className={label}>Status
          <select className={control} value={selectedStatus} onChange={(event) => onStatusChange(event.target.value)}>
            <option value="All">All statuses</option>
            {["Published", "Draft", "Scheduled", "Archived"].map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
        <label className={label}>Category
          <select className={control} value={selectedCategory} onChange={(event) => onCategoryChange(event.target.value)}>
            <option value="All">All categories</option>
            {BLOG_CATEGORIES.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        {onPostTypeChange && <label className={label}>Format
          <select className={control} value={selectedPostType} onChange={(event) => onPostTypeChange(event.target.value)}>
            <option value="All">All formats</option>
            <option value="article">Articles</option>
            <option value="blog">Blogs</option>
            <option value="mantra">Mantras &amp; Stotras</option>
            <option value="sukta">Vedic Suktas</option>
            <option value="stotra">Stotras &amp; Hymns</option>
          </select>
        </label>}
        {isFiltered && <button type="button" className="min-h-10 px-3 text-sm font-semibold text-saffron-800 hover:underline" onClick={() => {
          onSearchChange("");
          onCategoryChange("All");
          onStatusChange("All");
          onPostTypeChange?.("All");
        }}>Clear filters</button>}
      </div>
    </section>
  );
}
