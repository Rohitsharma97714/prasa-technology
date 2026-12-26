import { CmsImage } from "@/components/shared/CmsImage";

import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  FileText,
  UserRound,
} from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

import type { BlogSummary } from "@/types/content";

interface BlogCardProps {
  post: BlogSummary;
}

export function BlogCard({ post }: BlogCardProps) {
  const date = new Date(post.publishedAt);

  const publishedDate = Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(date);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-white shadow-card transition-shadow hover:shadow-elevated motion-reduce:transition-none">
      {post.image ? (
        <div className="aspect-video overflow-hidden"><CmsImage image={post.image} /></div>
      ) : (
      <div
        aria-hidden="true"
        className="flex aspect-video items-center justify-center bg-light-blue text-primary"
      >
        <FileText size={56} strokeWidth={1.4} />
      </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <Badge
          variant="primary"
          className="self-start"
        >
          {post.category}
        </Badge>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
          {post.authorName && <span className="flex items-center gap-2">
            <UserRound size={14} aria-hidden="true" />
            {post.authorName}
          </span>}

          {publishedDate && (
            <span className="flex items-center gap-2">
              <CalendarDays
                size={14}
                aria-hidden="true"
              />
              <time dateTime={post.publishedAt}>
                {publishedDate}
              </time>
            </span>
          )}
        </div>

        <h3 className="mt-4 text-xl font-semibold">
          <Link
            href={`/blog/${post.slug}`}
            className="hover:text-primary"
          >
            {post.title}
          </Link>
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
          {post.excerpt}
        </p>

        <LinkButton
          href={`/blog/${post.slug}`}
          variant="ghost"
          className="mt-5 self-start px-0"
          rightIcon={<ArrowRight size={17} />}
          aria-label={`Read ${post.title}`}
        >
          Read Article
        </LinkButton>
      </div>
    </article>
  );
}
