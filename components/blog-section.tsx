"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChevronRight, Calendar, Clock, Loader2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

interface Blog {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  image: string | null;
  author: string;
  category: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

// Category color mapping
const getCategoryColor = (category: string) => {
  const colors: { [key: string]: string } = {
    "Travel Guide": "bg-cambodia-500",
    "Food & Culture": "bg-heritage-500",
    "Beach Guide": "bg-temple-500",
    "Cultural Heritage": "bg-angkor-600",
    Adventure: "bg-green-500",
    Tips: "bg-blue-500",
  };
  return colors[category] || "bg-cambodia-500";
};

// Calculate read time based on content length
const calculateReadTime = (content: string) => {
  const wordsPerMinute = 200;
  const words = content.split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
};

// Format date
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export function BlogSection() {
  const [posts, setPosts] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      const response = await fetch("/api/blogs");
      const result = await response.json();

      if (result.success && Array.isArray(result.data)) {
        // Filter published blogs and limit to 3
        const publishedBlogs = result.data
          .filter((blog: Blog) => blog.published)
          .slice(0, 3);
        setPosts(publishedBlogs);
      }
    } catch (error) {
      console.error("Error fetching blogs:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-10 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-cambodia-500" />
          </div>
        </div>
      </section>
    );
  }

  if (posts.length === 0) return null;
  if (posts.length === 0) return null;

  return (
    <section className="py-10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-cambodia-500 text-xs font-semibold uppercase tracking-wider mb-1 block">
              Our Blog
            </span>
            <h2 className="text-2xl font-bold text-gray-900">
              Stories from Cambodia
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Travel tips, guides, and inspiring stories from our community of
              explorers
            </p>
          </div>
          <Link href="/blogs">
            <Button
              variant="outline"
              className="border-cambodia-500 text-cambodia-600 hover:bg-cambodia-500 hover:text-white gap-1.5 font-medium transition-all"
            >
              View All Posts
              <ChevronRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* Blog Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link key={post.id} href={`/blogs/${post.slug}`}>
              <Card className="overflow-hidden group cursor-pointer bg-white border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300 rounded-2xl h-full py-0 gap-0">
                {/* Image Container */}
                <div className="relative h-48 overflow-hidden rounded-t-2xl">
                  <Image
                    src={
                      post.image ||
                      "https://images.unsplash.com/photo-1539650116574-75c0c6d73f6e?w=800&q=80"
                    }
                    alt={post.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />

                  {/* Category Badge */}
                  <div
                    className={`absolute top-3 left-3 ${getCategoryColor(post.category)} text-white text-xs font-semibold rounded-lg px-3 py-1.5 shadow-md`}
                  >
                    {post.category}
                  </div>
                </div>

                <CardContent className="p-5">
                  {/* Meta Info */}
                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-3">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatDate(post.createdAt)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{calculateReadTime(post.content)}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <h3 className="font-bold text-base text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors mb-2">
                    {post.title}
                  </h3>

                  {/* Excerpt */}
                  <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                    {post.excerpt || post.content.substring(0, 150) + "..."}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Newsletter CTA */}
        {/* <div className="mt-12 bg-gradient-to-r from-cambodia-500 to-heritage-500 rounded-2xl p-8 text-white text-center">
          <h3 className="text-xl font-bold mb-2">
            Get Travel Tips & Inspiration
          </h3>
          <p className="text-white/90 mb-6 max-w-lg mx-auto text-sm">
            Subscribe to our newsletter for the latest stories, travel guides,
            and exclusive offers.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2.5 rounded-xl text-white-900 text-sm placeholder:text-white-500  border"
            />
            <Button className="bg-white text-cambodia-600 hover:bg-gray-100 font-medium px-6 rounded-xl">
              Subscribe
            </Button>
          </div>
        </div> */}
        <div className="mt-12 p-6 sm:p-8 text-center">
          <h3 className="text-lg sm:text-xl font-semibold text-gray-900">
            Get Travel Tips & Inspiration
          </h3>
          <p className="mt-2 text-sm text-gray-600 max-w-lg mx-auto">
            Subscribe to our newsletter for curated stories, practical travel
            guides, and occasional special offers.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400/30 focus:border-orange-400"
            />
            <button className="rounded-xl bg-orange-500 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-orange-400/40">
              Subscribe
            </button>
          </div>

          <p className="mt-3 text-xs text-gray-400">
            No spam. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </section>
  );
}
