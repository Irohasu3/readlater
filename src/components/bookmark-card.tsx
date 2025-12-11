import { useState } from "react"; // <- add this
import { formatDistanceToNow } from "date-fns";
import { Bookmark, useApp } from "@/lib/store";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, Trash2, Edit2, Calendar } from "lucide-react";
import { Badge } from "@/components/ui/badge";


interface BookmarkCardProps {
  bookmark: Bookmark;
  onEdit: (bookmark: Bookmark) => void;
}

export function BookmarkCard({ bookmark, onEdit }: BookmarkCardProps) {
  const { deleteBookmark } = useApp();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this bookmark?")) return;
    setDeleting(true);
    await deleteBookmark(bookmark.id);
    setDeleting(false);
  };

  return (
    <Card className="group h-full flex flex-col hover:shadow-lg transition-all duration-300 border-border/50 hover:border-primary/20 bg-card">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start gap-4">
          <div className="space-y-1">
            {bookmark.category && (
              <Badge
                variant="secondary"
                className="mb-2 text-xs font-medium text-muted-foreground bg-secondary/50"
              >
                {bookmark.category}
              </Badge>
            )}
            <h3 className="font-serif font-semibold text-lg leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2">
              {bookmark.title}
            </h3>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-grow pb-2">
        <p className="text-sm text-muted-foreground line-clamp-3 mb-4">
          {bookmark.description || "No description provided."}
        </p>

        <div className="flex items-center gap-2 text-xs text-muted-foreground/60">
          <Calendar className="h-3 w-3" />
          <span>
            Added{" "}
            {bookmark.createdAt
              ? formatDistanceToNow(new Date(bookmark.createdAt))
              : "unknown"}{" "}
            ago
          </span>
        </div>
      </CardContent>

      <CardFooter className="pt-2 flex justify-between border-t bg-muted/20 mt-auto">
        <a
          href={bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-primary hover:underline flex items-center gap-1"
        >
          <ExternalLink className="h-3 w-3" />
          Visit Link
        </a>

        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-primary"
            onClick={() => onEdit(bookmark)}
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={handleDelete}
            disabled={deleting}
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
