
"use client";

import { useState } from "react";
import { BookOpen, Search } from "lucide-react";

import { BlogCard } from "./BlogCard";
import { Button } from "@/components/ui/Button";

import type { BlogSummary } from "@/types/content";

interface BlogExplorerProps {
  posts: BlogSummary[];
}

export function BlogExplorer({
  posts,
}: BlogExplorerProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);

  const pageSize = 9;

  const categories = Array.from(
    new Set(posts.map((post) => post.category))
  ).sort();

  const tags = Array.from(
    new Set(posts.flatMap((post) => post.tags))
  ).sort();

  const filteredPosts = posts
    .filter((post) => {
      const query = search.trim().toLowerCase();

      const matchesSearch = [
        post.title,
        post.excerpt,
        post.category,
        ...post.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query);

      return (
        matchesSearch &&
        (!category || post.category === category) &&
        (!tag || post.tags.includes(tag))
      );
    })
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() -
        new Date(a.publishedAt).getTime()
    );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredPosts.length / pageSize)
  );

  const currentPage = Math.min(page, totalPages);

  const visiblePosts = filteredPosts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  function resetFilters() {
    setSearch("");
    setCategory("");
    setTag("");
    setPage(1);
  }

  const fieldClass =
    "min-h-12 w-full rounded-md border border-border bg-white px-4 py-3 text-sm";

  return (
    <div>
      <div className="mb-8 grid gap-5 rounded-xl border border-border bg-white p-6 shadow-card md:grid-cols-[2fr_1fr_1fr]">
        <div>
          <label
            htmlFor="blog-search"
            className="mb-2 block text-sm font-medium"
          >
            Search articles
          </label>

          <div className="relative">
            <Search
              size={18}
              aria-hidden="true"
              className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            />

            <input
              id="blog-search"
              type="search"
              value={search}
              placeholder="Search insights..."
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className={`${fieldClass} pl-11`}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="blog-category"
            className="mb-2 block text-sm font-medium"
          >
            Category
          </label>

          <select
            id="blog-category"
            value={category}
            className={fieldClass}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="blog-tag"
            className="mb-2 block text-sm font-medium"
          >
            Topic
          </label>

          <select
            id="blog-tag"
            value={tag}
            className={fieldClass}
            onChange={(event) => {
              setTag(event.target.value);
              setPage(1);
            }}
          >
            <option value="">All Topics</option>

            {tags.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted">
          {filteredPosts.length} articles found
        </p>

        {(search || category || tag) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetFilters}
          >
            Clear Filters
          </Button>
        )}
      </div>

      {visiblePosts.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePosts.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <BookOpen
            size={48}
            aria-hidden="true"
            className="mx-auto mb-6 text-primary"
          />

          <h3 className="text-2xl font-semibold">
            {posts.length === 0
              ? "New Insights Coming Soon"
              : "No Matching Articles"}
          </h3>

          <p className="mx-auto mt-4 max-w-lg text-muted">
            {posts.length === 0
              ? "Technology articles and business insights will be available once approved content is published."
              : "Try adjusting your search or filters."}
          </p>

          {posts.length > 0 && (
            <Button
              className="mt-6"
              onClick={resetFilters}
            >
              Reset Filters
            </Button>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Article pagination"
          className="mt-10 flex flex-wrap items-center justify-center gap-4"
        >
          <Button
            variant="secondary"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </Button>

          <span className="text-sm text-muted">
            Page {currentPage} of {totalPages}
          </span>

          <Button
            variant="secondary"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </Button>
        </nav>
      )}
    </div>
  );
}
