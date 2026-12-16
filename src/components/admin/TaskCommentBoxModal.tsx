"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  MessageSquare,
  Send,
  Paperclip,
  Reply,
  Search,
  History,
  FileText,
  Download,
  Trash2,
  Edit3,
  MoreVertical,
  Filter,
  Calendar,
  User,
  Check,
} from "lucide-react";

export interface CommentAttachment {
  name: string;
  url: string;
  mimeType: string;
  size: number;
}

interface TaskCommentBoxModalProps {
  task: any;
  entityType?: "task" | "project" | "inquiry" | "record";
  currentUser: any;
  onClose: () => void;
  onRefreshParent: () => void;
  onNotify: (msg: string) => void;
}

function isImageFile(att: CommentAttachment): boolean {
  const mime = String(att.mimeType || "").toLowerCase();
  const url = String(att.url || "").toLowerCase();
  return mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(url);
}

function getInitials(name: string): string {
  const parts = String(name || "U").trim().split(/\s+/);
  return ((parts[0]?.[0] || "") + (parts[1]?.[0] || "")).toUpperCase() || "U";
}

function formatRoleLabel(role: string): { label: string; cls: string } {
  const r = String(role || "employee").toLowerCase();
  if (r === "super_admin") return { label: "Super Admin", cls: "bg-purple-100 text-purple-800" };
  if (r === "admin") return { label: "Admin", cls: "bg-indigo-100 text-indigo-800" };
  return { label: "Staff", cls: "bg-emerald-100 text-emerald-800" };
}

export function TaskCommentBoxModal({
  task,
  entityType = "task",
  currentUser,
  onClose,
  onRefreshParent,
  onNotify,
}: TaskCommentBoxModalProps) {
  const [viewMode, setViewMode] = useState<"discussion" | "history">("discussion");
  const [comments, setComments] = useState<any[]>(Array.isArray(task?.comments) ? task.comments : []);
  const [historyLogs, setHistoryLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Search & Filter state
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterAuthor, setFilterAuthor] = useState("");
  const [filterDate, setFilterDate] = useState("");

  // Composer state
  const [newText, setNewText] = useState("");
  const [replyToComment, setReplyToComment] = useState<any | null>(null);
  const [pendingAttachments, setPendingAttachments] = useState<CommentAttachment[]>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Edit / Menu state
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentUserId = currentUser?.id ? Number(currentUser.id) : null;
  const currentUserRole = String(currentUser?.role || "employee").toLowerCase();
  const isPrivilegedAdmin = currentUserRole === "admin" || currentUserRole === "super_admin";

  const loadComments = async () => {
    if (!task?.id) return;
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        taskId: String(task.id),
        entityType,
        entityId: String(task.id),
        includeHistory: "1",
      });
      if (searchKeyword.trim()) qs.set("q", searchKeyword.trim());
      if (filterAuthor.trim()) qs.set("author", filterAuthor.trim());
      if (filterDate.trim()) qs.set("date", filterDate.trim());

      const r = await fetch(`/api/tasks/comments?${qs.toString()}`, { cache: "no-store" });
      const d = await r.json();
      if (d.success) {
        setComments(d.comments || []);
        setHistoryLogs(d.history || []);
      }
    } catch {}
    setLoading(false);
  };

  useEffect(() => {
    loadComments();
  }, [task?.id, searchKeyword, filterAuthor, filterDate]);

  const uniqueAuthors = useMemo(() => {
    const names = new Set<string>();
    for (const c of comments) {
      if (c.author_name) names.add(c.author_name);
    }
    return Array.from(names).sort();
  }, [comments]);

  // Build threaded structure (top-level + replies grouped by parent_comment_id)
  const { topLevelComments, repliesByParent } = useMemo(() => {
    const byParent: Record<number, any[]> = {};
    const idSet = new Set(comments.map((c) => c.id));
    const roots: any[] = [];

    for (const c of comments) {
      if (c.parent_comment_id && idSet.has(c.parent_comment_id)) {
        if (!byParent[c.parent_comment_id]) byParent[c.parent_comment_id] = [];
        byParent[c.parent_comment_id].push(c);
      } else {
        roots.push(c);
      }
    }
    return { topLevelComments: roots, repliesByParent: byParent };
  }, [comments]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingFile(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        const r = await fetch("/api/tasks/comments/upload", { method: "POST", body: fd });
        const d = await r.json();
        if (d.success && d.attachment) {
          setPendingAttachments((prev) => [...prev, d.attachment]);
        } else {
          onNotify(d.message || `Failed to upload ${file.name}`);
        }
      }
    } finally {
      setUploadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim() && pendingAttachments.length === 0) return;
    setSubmitting(true);
    try {
      const r = await fetch("/api/tasks/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: task.id,
          entityType,
          entityId: task.id,
          parentCommentId: replyToComment?.id || null,
          authorUserId: currentUserId,
          authorName: currentUser?.name || "Admin",
          authorEmail: currentUser?.email || "",
          authorRole: currentUserRole,
          attachments: pendingAttachments,
          commentText: newText.trim(),
        }),
      });
      const d = await r.json();
      if (d.success) {
        setNewText("");
        setPendingAttachments([]);
        setReplyToComment(null);
        onNotify(replyToComment ? "Reply posted & notification sent." : "Comment posted & notification sent.");
        await loadComments();
        onRefreshParent();
      } else {
        onNotify(d.message || "Failed to post comment.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveEdit = async (commentId: number) => {
    if (!editingText.trim()) return;
    const r = await fetch("/api/tasks/comments", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        commentId,
        commentText: editingText.trim(),
        actorUserId: currentUserId,
        actorName: currentUser?.name || "Admin",
        actorRole: currentUserRole,
      }),
    });
    const d = await r.json();
    if (d.success) {
      setEditingId(null);
      onNotify("Comment updated.");
      await loadComments();
      onRefreshParent();
    } else {
      onNotify(d.message || "Could not update comment.");
    }
  };

  const handleDelete = async (commentId: number) => {
    setMenuOpenId(null);
    const qs = new URLSearchParams({
      commentId: String(commentId),
      deletedBy: currentUser?.name || "Admin",
      actorUserId: String(currentUserId || ""),
      actorRole: currentUserRole,
    });
    const r = await fetch(`/api/tasks/comments?${qs.toString()}`, { method: "DELETE" });
    const d = await r.json();
    if (d.success) {
      onNotify("Comment deleted.");
      await loadComments();
      onRefreshParent();
    } else {
      onNotify(d.message || "Permission denied.");
    }
  };

  const renderCommentCard = (cm: any, isReply = false) => {
    const isDeleted = Boolean(cm.is_deleted);
    const isEditing = editingId === cm.id;
    const isOwner = Boolean(currentUserId && cm.author_user_id && Number(cm.author_user_id) === currentUserId);
    const canEdit = !isDeleted && (isOwner || isPrivilegedAdmin);
    const canDelete = !isDeleted && (isOwner || isPrivilegedAdmin);
    const roleBadge = formatRoleLabel(cm.author_role);
    const attachments: CommentAttachment[] = Array.isArray(cm.attachments) ? cm.attachments : [];

    return (
      <div
        key={cm.id}
        className={`p-3.5 rounded-2xl border transition-all ${
          isReply
            ? "ml-6 sm:ml-10 bg-white border-indigo-100 shadow-2xs"
            : "bg-slate-50/80 border-slate-200"
        } space-y-2 relative`}
      >
        {/* User Details Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {cm.author_avatar ? (
              <img
                src={cm.author_avatar}
                alt={cm.author_name}
                className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-[11px] font-extrabold flex items-center justify-center shrink-0">
                {getInitials(cm.author_name)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <strong className="text-slate-900 truncate">{cm.author_name}</strong>
                <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${roleBadge.cls}`}>
                  {roleBadge.label}
                </span>
              </div>
              <div className="text-[10px] font-mono text-slate-500">
                {cm.created_at ? new Date(cm.created_at).toLocaleString("en-IN") : ""}
                {Boolean(cm.is_edited) && !isDeleted ? " • (edited)" : ""}
              </div>
            </div>
          </div>

          {/* Actions: Reply + Edit/Delete Menu */}
          {!isDeleted && (
            <div className="flex items-center gap-1 shrink-0">
              {!isReply && (
                <button
                  type="button"
                  onClick={() => setReplyToComment(cm)}
                  className="px-2 py-1 rounded-lg hover:bg-indigo-50 text-indigo-700 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  title="Reply to this comment"
                >
                  <Reply className="w-3 h-3" />
                  <span className="hidden sm:inline">Reply</span>
                </button>
              )}
              {(canEdit || canDelete) && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setMenuOpenId(menuOpenId === cm.id ? null : cm.id)}
                    className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer"
                    title="Comment options"
                  >
                    <MoreVertical className="w-3.5 h-3.5" />
                  </button>
                  {menuOpenId === cm.id && (
                    <div className="absolute right-0 mt-1 w-32 rounded-xl bg-white border border-slate-200 shadow-lg py-1 z-30 text-xs">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(cm.id);
                            setEditingText(cm.comment_text);
                            setMenuOpenId(null);
                          }}
                          className="w-full text-left px-3 py-1.5 hover:bg-indigo-50 text-slate-800 font-semibold flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Edit</span>
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(cm.id)}
                          className="w-full text-left px-3 py-1.5 hover:bg-rose-50 text-rose-700 font-semibold flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Body / Edit Form / Deleted Placeholder */}
        {isDeleted ? (
          <p className="text-xs italic text-slate-500 pl-10">
            This comment was deleted by {cm.deleted_by_name || "someone"}.
          </p>
        ) : isEditing ? (
          <div className="space-y-2 pt-1 pl-10">
            <textarea
              rows={2}
              value={editingText}
              onChange={(e) => setEditingText(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white text-slate-900"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-3 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveEdit(cm.id)}
                className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Check className="w-3 h-3" />
                <span>Save</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="pl-10 space-y-2">
            <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">{cm.comment_text}</p>
            {attachments.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {attachments.map((att, idx) =>
                  isImageFile(att) ? (
                    <a
                      key={idx}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group relative block rounded-xl overflow-hidden border border-slate-200 bg-white shadow-2xs"
                      title={att.name}
                    >
                      <img src={att.url} alt={att.name} className="h-20 w-24 object-cover" />
                      <div className="px-1.5 py-0.5 text-[9px] font-semibold text-slate-700 truncate max-w-24 bg-white/90">
                        {att.name}
                      </div>
                    </a>
                  ) : (
                    <a
                      key={idx}
                      href={att.url}
                      target="_blank"
                      rel="noreferrer"
                      download={att.name}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 text-[11px] font-bold text-slate-800"
                    >
                      <FileText className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="truncate max-w-[160px]">{att.name}</span>
                      <Download className="w-3 h-3 text-slate-400 shrink-0" />
                    </a>
                  )
                )}
              </div>
            )}
          </div>
        )}

        {/* Nested Replies */}
        {!isReply && Array.isArray(repliesByParent[cm.id]) && repliesByParent[cm.id].length > 0 && (
          <div className="space-y-2 pt-2">
            {repliesByParent[cm.id].map((rep: any) => renderCommentCard(rep, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200 max-w-3xl w-full p-5 sm:p-6 shadow-2xl space-y-4 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3 shrink-0">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span>Task Discussion &amp; Comment Box ({comments.length})</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Task: <strong className="text-slate-800">{task?.title}</strong> &bull; Threaded replies, attachments, history &amp; email notifications.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode("discussion")}
                className={`px-3 py-1 rounded-lg cursor-pointer ${
                  viewMode === "discussion" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
                }`}
              >
                Discussion
              </button>
              <button
                type="button"
                onClick={() => setViewMode("history")}
                className={`px-3 py-1 rounded-lg inline-flex items-center gap-1 cursor-pointer ${
                  viewMode === "history" ? "bg-white text-indigo-700 shadow-2xs" : "text-slate-600"
                }`}
              >
                <History className="w-3 h-3" />
                <span>History ({historyLogs.length})</span>
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filter Bar */}
        {viewMode === "discussion" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 shrink-0 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="Search keyword or file..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
              />
            </div>
            <div className="relative">
              <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <select
                value={filterAuthor}
                onChange={(e) => setFilterAuthor(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
              >
                <option value="">All Users</option>
                {uniqueAuthors.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full pl-8 pr-2 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-900"
                />
              </div>
              {(searchKeyword || filterAuthor || filterDate) && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchKeyword("");
                    setFilterAuthor("");
                    setFilterDate("");
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[11px] font-bold text-slate-600 hover:bg-slate-100"
                  title="Clear Filters"
                >
                  <Filter className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Body: Discussion OR History */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {viewMode === "history" ? (
            historyLogs.length === 0 ? (
              <p className="text-xs text-slate-500 py-8 text-center">No comment history recorded yet.</p>
            ) : (
              historyLogs.map((h) => (
                <div key={h.id} className="p-3 rounded-2xl border border-slate-200 bg-slate-50 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-slate-900">
                      {h.actor_name}{" "}
                      <span
                        className={`ml-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          h.action_type === "created"
                            ? "bg-emerald-100 text-emerald-800"
                            : h.action_type === "edited"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {h.action_type}
                      </span>
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">
                      {h.created_at ? new Date(h.created_at).toLocaleString("en-IN") : ""}
                    </span>
                  </div>
                  {h.previous_text && (
                    <div className="text-[11px] text-slate-500 line-through">Before: {h.previous_text}</div>
                  )}
                  {h.new_text && <div className="text-xs text-slate-800">Content: {h.new_text}</div>}
                </div>
              ))
            )
          ) : loading && comments.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading comments...</p>
          ) : topLevelComments.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              No comments match your filter. Start the discussion below.
            </p>
          ) : (
            topLevelComments.map((cm) => renderCommentCard(cm, false))
          )}
        </div>

        {/* Composer */}
        {viewMode === "discussion" && (
          <form onSubmit={handleSubmitComment} className="pt-3 border-t border-slate-100 space-y-2.5 shrink-0">
            {replyToComment && (
              <div className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-800">
                <span>
                  Replying to <strong>{replyToComment.author_name}</strong>: &ldquo;
                  {String(replyToComment.comment_text || "").slice(0, 60)}&rdquo;
                </span>
                <button
                  type="button"
                  onClick={() => setReplyToComment(null)}
                  className="text-indigo-600 hover:text-indigo-900 font-bold"
                >
                  Cancel
                </button>
              </div>
            )}

            {pendingAttachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {pendingAttachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-[11px] font-bold text-slate-800"
                  >
                    <FileText className="w-3 h-3 text-indigo-600" />
                    <span className="truncate max-w-[140px]">{att.name}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setPendingAttachments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-rose-600 hover:text-rose-800"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <textarea
              rows={2}
              value={newText}
              onChange={(e) => setNewText(e.target.value)}
              placeholder={
                replyToComment
                  ? `Write a reply to ${replyToComment.author_name}...`
                  : "Write a comment or update... (Admin/Staff notified automatically)"
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs bg-white text-slate-900 focus:outline-none focus:border-indigo-500"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt,.csv,.zip"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={uploadingFile}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Paperclip className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{uploadingFile ? "Uploading..." : "Attach File / Image / PDF"}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting || (!newText.trim() && pendingAttachments.length === 0)}
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? "Sending..." : replyToComment ? "Post Reply" : "Send Comment"}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
