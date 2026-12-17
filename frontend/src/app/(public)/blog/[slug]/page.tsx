import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  CalendarDays,
  UserRound,
} from "lucide-react";

import { PageHero } from "@/components/shared/PageHero";
import { Container } from "@/components/shared/Container";
import { Section } from "@/components/shared/Section";

import { Badge } from "@/components/ui/Badge";
import { LinkButton } from "@/components/ui/LinkButton";

import {
  getBlogPostBySlug,
} from "@/services/content.service";

interface BlogPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;

  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return createPageMetadata({
  title: post.title,
  description: post.excerpt,
  path: `/blog/${post.slug}`,
  type: "article",
  index: false,
});
}

export default async function BlogDetailPage({
  params,
}: BlogPageProps) {
  const { slug } = await params;

  const post = await getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const formattedDate = new Intl.DateTimeFormat(
    "en-IN",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }
  ).format(new Date(post.publishedAt));

  return (
    <>
      <PageHero
        eyebrow="Insights"
        title={post.title}
        description={post.excerpt}
        breadcrumbs={[
          {
            label: "Insights",
            href: "/blog",
          },
          {
            label: post.title,
          },
        ]}
      />

      <Section
        background="white"
        spacing="lg"
      >
        <Container size="md">
          <article>

            {/* Article Category */}
            <Badge variant="primary">
              {post.category}
            </Badge>

            {/* Article Metadata */}
            <div className="mt-5 flex flex-wrap items-center gap-5 border-b border-border pb-6 text-sm text-muted">
              <span className="inline-flex items-center gap-2">
                <UserRound
                  size={18}
                  aria-hidden="true"
                />

                {post.authorName}
              </span>

              <span className="inline-flex items-center gap-2">
                <CalendarDays
                  size={18}
                  aria-hidden="true"
                />

                <time dateTime={post.publishedAt}>
                  {formattedDate}
                </time>
              </span>
            </div>

            {/* Article Content */}
            <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-foreground">
              {post.content}
            </div>

            {/* Article Tags */}
            {post.tags.length > 0 && (
              <div className="mt-10 border-t border-border pt-6">
                <h2 className="mb-4 text-lg font-semibold">
                  Tags
                </h2>

                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-10">
              <LinkButton
                href="/blog"
                variant="secondary"
                leftIcon={
                  <ArrowLeft size={18} />
                }
              >
                Back to Insights
              </LinkButton>
            </div>

          </article>
        </Container>
      </Section>
    </>
  );
}
