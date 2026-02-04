"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, User, ArrowRight } from "lucide-react";
import { blogs, Blog } from "@/lib/data/blogs";

const INITIAL_LOAD = 12;
const LOAD_MORE_AMOUNT = 6;

export function BlogList() {
  const [visibleCount, setVisibleCount] = useState(INITIAL_LOAD);
  const totalBlogs = blogs.length;
  const visibleBlogs = blogs.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_AMOUNT, totalBlogs));
  };

  const canLoadMore = visibleCount < totalBlogs;

  return (
    <section className="py-10 bg-gray-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-8">
          <span className="inline-block bg-cambodia-50 text-cambodia-600 text-sm font-semibold rounded-full px-4 py-2 mb-4">
            📝 Travel Stories
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Cambodia Travel Blog
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
            Discover stories, tips, and insights from our travels across
            Cambodia
          </p>
          <p className="text-sm text-gray-500">
            Showing {visibleBlogs.length} of {totalBlogs} blogs
          </p>
        </div>

        {/* Blog Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {visibleBlogs.map((blog, index) => {
            // Determine badge
            let badge = "";
            let badgeStyle = "";
            if (index === 0) {
              badge = "Latest";
              badgeStyle = "bg-gradient-to-r from-amber-500 to-orange-500";
            } else if (blog.category === "Culture") {
              badge = "Culture";
              badgeStyle = "bg-gradient-to-r from-purple-500 to-pink-500";
            } else if (blog.category === "Adventure") {
              badge = "Adventure";
              badgeStyle = "bg-gradient-to-r from-green-500 to-teal-500";
            }

            return (
              <Link
                key={blog.id}
                href={`/blogs/${blog.id}`}
                className="block h-full"
              >
                <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-gray-200 bg-white rounded-2xl h-full flex flex-col py-0 gap-0">
                  {/* Image Container */}
                  <div className="relative w-full h-48 flex-shrink-0 overflow-hidden bg-gray-100 rounded-t-2xl">
                    <Image
                      src={blog.image}
                      alt={blog.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />

                    {/* Badge */}
                    {badge && (
                      <div className="absolute top-4 left-4 z-10">
                        <span
                          className={`${badgeStyle} text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-lg`}
                        >
                          {badge}
                        </span>
                      </div>
                    )}

                    {/* Category Badge */}
                    <div className="absolute top-4 right-4 z-10">
                      <span className="bg-white/95 text-gray-800 text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-sm">
                        {blog.category}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <CardContent className="p-5 flex-1 flex flex-col">
                    {/* Title */}
                    <h3 className="font-bold text-base text-gray-900 line-clamp-2 group-hover:text-cambodia-600 transition-colors mb-3 leading-snug">
                      {blog.title}
                    </h3>

                    {/* Excerpt */}
                    <p className="text-sm text-gray-500 mb-4 line-clamp-3 leading-relaxed">
                      {blog.excerpt}
                    </p>

                    {/* Meta Information */}
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          <span>{blog.author}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>
                            {new Date(blog.date).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>{blog.readTime}</span>
                      </div>
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Read More Button */}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="w-full justify-between text-cambodia-600 hover:text-cambodia-700 hover:bg-cambodia-50 rounded-xl font-medium"
                    >
                      Read Article
                      <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform" />
                    </Button>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        {/* Load More Button */}
        {canLoadMore && (
          <div className="text-center">
            <Button
              onClick={handleLoadMore}
              className="bg-cambodia-500 hover:bg-cambodia-600 text-white rounded-xl px-8 py-3 font-medium shadow-sm hover:shadow-md transition-all"
            >
              Load More Blogs
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <p className="text-sm text-gray-500 mt-2">
              {totalBlogs - visibleCount} more articles available
            </p>
          </div>
        )}

        {/* End Message */}
        {!canLoadMore && visibleCount > INITIAL_LOAD && (
          <div className="text-center py-8">
            <p className="text-gray-600">
              You've reached the end of our blog collection. Check back soon for
              new articles!
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
