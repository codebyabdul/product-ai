"use client";

import React, { useEffect, useState } from "react";
import { MessageSquare, Eye, Trash2, Calendar, User, Clock } from "lucide-react";
import { chatService } from "@/features/chat/services/chat.service";
import { Conversation } from "@/features/chat/types/chat.types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";

export default function AdminConversationsPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [inspectingConv, setInspectingConv] = useState<Conversation | null>(null);

  useEffect(() => {
    chatService
      .fetchConversations()
      .then((list) => setConversations(list))
      .catch(() => setConversations(chatService.getConversations()));
  }, []);

  const handleInspect = async (conv: Conversation) => {
    setInspectingConv(conv);
    try {
      const full = await chatService.fetchConversation(conv.id);
      if (full) setInspectingConv(full);
    } catch {
      // Keep summary if detail fetch fails
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Delete this conversation record?")) {
      try {
        await chatService.removeConversation(id);
        setConversations((prev) => prev.filter((c) => c.id !== id));
        toast.success("Conversation deleted");
      } catch {
        toast.error("Failed to delete conversation");
      }
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Conversation Monitoring</h1>
        <p className="text-xs text-muted-foreground mt-1">
          Inspect customer dialogue sessions, user intent queries, and generated product recommendations.
        </p>
      </div>

      <div className="rounded-xl border bg-card shadow-xs overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-muted/40 border-b">
            <tr>
              <th className="p-3 text-left font-semibold text-muted-foreground">Title</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Message Count</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Last Activity</th>
              <th className="p-3 text-left font-semibold text-muted-foreground">Status</th>
              <th className="p-3 text-right font-semibold text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {conversations.map((conv) => (
              <tr key={conv.id} className="hover:bg-muted/20 transition-colors">
                <td className="p-3 font-semibold text-foreground flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" />
                  <span>{conv.title || "Untitled Discovery"}</span>
                </td>
                <td className="p-3 text-muted-foreground">{conv.messages.length} messages</td>
                <td className="p-3 text-muted-foreground">
                  {new Date(conv.updated_at).toLocaleString()}
                </td>
                <td className="p-3">
                  <Badge variant="outline" className="text-[10px] bg-emerald-500/10 text-emerald-600 border-emerald-500/20">
                    Active
                  </Badge>
                </td>
                <td className="p-3 text-right space-x-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleInspect(conv)}
                    className="h-7 text-xs gap-1"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Inspect</span>
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => handleDelete(conv.id)}
                    className="h-7 w-7 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Conversation Inspector Dialog */}
      <Dialog open={!!inspectingConv} onOpenChange={(open) => !open && setInspectingConv(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">
              {inspectingConv?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            {inspectingConv?.messages.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border text-xs space-y-1 ${
                  m.role === "user" ? "bg-primary/5 border-primary/20" : "bg-muted/30"
                }`}
              >
                <div className="flex justify-between items-center text-muted-foreground font-semibold">
                  <span className="capitalize text-foreground font-bold">{m.role}</span>
                  <span>{new Date(m.created_at).toLocaleTimeString()}</span>
                </div>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">{m.content}</p>
                {m.genui && m.genui.length > 0 && (
                  <div className="pt-2 border-t mt-2">
                    <span className="text-[10px] font-mono text-primary font-bold">
                      Emitted GenUI Components: {m.genui.map((c) => c.type).join(", ")}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
