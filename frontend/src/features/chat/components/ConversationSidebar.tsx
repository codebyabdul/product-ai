"use client";

import React from "react";
import Link from "next/link";
import { Plus, MessageSquare, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { Conversation } from "../types/chat.types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ConversationSidebarProps {
  conversations: Conversation[];
  activeId?: string;
  onSelect: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function ConversationSidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  isOpen,
  onToggle,
}: ConversationSidebarProps) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 top-[57px] z-20 bg-black/40 backdrop-blur-xs md:hidden"
          onClick={onToggle}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "border-r bg-card/95 md:bg-card/40 backdrop-blur transition-all duration-300 flex flex-col shrink-0 min-h-0",
          // Mobile: fixed slide-over drawer; Desktop: inline collapsible sidebar
          "fixed md:relative inset-y-0 left-0 top-[57px] md:top-0 z-30 h-[calc(100dvh-57px)] md:h-full",
          isOpen
            ? "w-72 translate-x-0"
            : "-translate-x-full md:translate-x-0 w-72 md:w-14"
        )}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between p-3 border-b shrink-0">
          {isOpen && (
            <Button
              size="sm"
              onClick={onNew}
              className="flex-1 mr-2 gap-2 text-xs font-semibold h-8"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Chat</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-8 w-8 text-muted-foreground hover:text-foreground shrink-0"
            title={isOpen ? "Collapse history" : "Expand history"}
          >
            {isOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </Button>
        </div>

        {/* Conversations List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-2 space-y-1">
          {conversations.map((conv) => {
            const isActive = conv.id === activeId;
            return (
              <div
                key={conv.id}
                onClick={() => onSelect(conv.id)}
                className={cn(
                  "group relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                {isOpen && (
                  <>
                    <span className="flex-1 truncate">{conv.title || "Untitled Chat"}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDelete(conv.id);
                      }}
                      className="opacity-100 md:opacity-0 md:group-hover:opacity-100 hover:text-destructive p-1 transition-opacity"
                      title="Delete conversation"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </>
                )}
              </div>
            );
          })}

          {conversations.length === 0 && isOpen && (
            <div className="p-4 text-center text-xs text-muted-foreground">
              No previous conversations.
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
