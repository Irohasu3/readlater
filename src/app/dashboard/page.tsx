"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp, Bookmark } from "@/lib/store";
import { BookmarkCard } from "@/components/bookmark-card";
import { BookmarkDialog } from "@/components/bookmark-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, Filter } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Dashboard() {
  const { user, bookmarks, fetchBookmarks } = useApp();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);

  useEffect(() => {
    if (!user) router.push("/auth/login");
  }, [user, router]);

  useEffect(() => {
    if (user) fetchBookmarks();
  }, [user, fetchBookmarks]);

  useEffect(() => {
    if (!isDialogOpen && user) fetchBookmarks();
  }, [isDialogOpen, user, fetchBookmarks]);

  const filteredBookmarks = bookmarks.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === "All" || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const handleEdit = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setIsDialogOpen(true);
  };

  const handleCreate = () => {
    setEditingBookmark(null);
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Page title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">My Library</h1>
          <p className="text-muted-foreground mt-1">
            {bookmarks.length} {bookmarks.length === 1 ? "item" : "items"} saved for later
          </p>
        </div>
        <Button
          onClick={handleCreate}
          className="shadow-sm px-4 py-2 text-lg flex items-center gap-2"
        >
          <Plus className="h-5 w-5" /> Add New Link
        </Button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 bg-card p-4 rounded-xl shadow-sm border border-border/50">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by title or description..."
            className="pl-9 bg-muted/30 border-none focus-visible:ring-1"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[180px] bg-muted/30 border-none">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Categories</SelectItem>
              <SelectItem value="Development">Development</SelectItem>
              <SelectItem value="Design">Design</SelectItem>
              <SelectItem value="Business">Business</SelectItem>
              <SelectItem value="Personal">Personal</SelectItem>
              <SelectItem value="Research">Research</SelectItem>
              <SelectItem value="General">General</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Bookmarks List */}
      {filteredBookmarks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredBookmarks.map((bookmark) => (
            <div key={bookmark.id} className="animate-in fade-in zoom-in duration-300">
              <BookmarkCard bookmark={bookmark} onEdit={handleEdit} />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 border-2 border-dashed border-border rounded-xl bg-muted/10">
          <div className="mx-auto bg-muted rounded-full p-4 w-16 h-16 flex items-center justify-center mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium">No bookmarks found</h3>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            {bookmarks.length === 0
              ? "Your library is empty. Start by adding your first link."
              : "Try adjusting your search or filters to find what you're looking for."}
          </p>
          {bookmarks.length === 0 && (
            <Button
              onClick={handleCreate}
              className="border border-border text-foreground bg-transparent hover:bg-muted px-4 py-2 rounded"
            >
              Add your first bookmark
            </Button>
          )}
        </div>
      )}

      {/* Bookmark Dialog */}
      <BookmarkDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        editBookmark={editingBookmark}
      />
    </div>
  );
}
