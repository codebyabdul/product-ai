"use client";

import React, { useEffect, useState } from "react";
import { Plus, Search, Tag as TagIcon, Trash2 } from "lucide-react";
import { productsService } from "@/features/products/services/products.service";
import { Tag } from "@/features/products/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [search, setSearch] = useState("");
  const [newTagName, setNewTagName] = useState("");

  useEffect(() => {
    productsService.getTags().then(setTags);
  }, []);

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagName.trim()) return;
    const tag: Tag = {
      id: `tag-${Date.now()}`,
      name: newTagName.trim(),
      usage_count: 0,
    };
    setTags([...tags, tag]);
    setNewTagName("");
    toast.success("Tag created");
  };

  const handleDelete = (id: string) => {
    setTags(tags.filter((t) => t.id !== id));
    toast.success("Tag deleted");
  };

  const filtered = tags.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tag Management</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Metadata tags for indexing, semantic filtering, and product feature classification.
        </p>
      </div>

      {/* Creation form */}
      <form onSubmit={handleAddTag} className="flex gap-2 max-w-md">
        <Input
          placeholder="New tag name (e.g. Lightweight, Noise Cancelling)..."
          value={newTagName}
          onChange={(e) => setNewTagName(e.target.value)}
          className="h-9 text-xs"
        />
        <Button type="submit" size="sm" className="gap-1.5 h-9 shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add Tag</span>
        </Button>
      </form>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9 h-9 text-xs"
        />
      </div>

      <div className="flex flex-wrap gap-2 pt-2">
        {filtered.map((tag) => (
          <div
            key={tag.id}
            className="flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs shadow-xs"
          >
            <TagIcon className="h-3.5 w-3.5 text-primary" />
            <span className="font-semibold text-foreground">{tag.name}</span>
            <Badge variant="secondary" className="text-[10px]">
              {tag.usage_count || 0} uses
            </Badge>
            <button
              onClick={() => handleDelete(tag.id)}
              className="text-muted-foreground hover:text-destructive ml-1"
              title="Delete tag"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
