"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import Navbar from "@/components/layout/Navbar";
import RightPanel from "@/components/layout/RightPanel";
import CollaborativeEditor from "@/components/editor/CollaborativeEditor";
import CommandPalette from "@/components/layout/CommandPalette";
import { useAppStore } from "@/store/useAppStore";

export default function Home() {
  const router = useRouter();
  const activeNoteId = useAppStore(state => state.activeNoteId);
  const notes = useAppStore(state => state.notes);
  const setNotes = useAppStore(state => state.setNotes);
  const user = useAppStore(state => state.user);
  const settings = useAppStore(state => state.settings);
  const isSidebarOpen = useAppStore(state => state.isSidebarOpen);

  // Auth guard
  useEffect(() => {
    if (user === null) router.push("/auth");
  }, [user, router]);

  const activeNote = notes.find(n => n._id === activeNoteId);

  const handleTitleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeNoteId || !user?.token || !activeNote) return;
    const newTitle = e.target.value;
    setNotes(notes.map(n => n._id === activeNoteId ? { ...n, title: newTitle } : n));
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/notes/${activeNoteId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${user.token}` },
        body: JSON.stringify({ title: newTitle })
      });
    } catch (err) { console.error("Failed to update title", err); }
  };

  if (!user) return null;

  const isLight = settings.theme === "light";
  // Sidebar visible only when isSidebarOpen AND not in focusMode
  const showSidebar = isSidebarOpen && !settings.focusMode;
  const showRightPanel = !settings.focusMode;

  return (
    <div className="flex h-full w-full overflow-hidden" style={{ background: "var(--bg)" }}>
      {/* Background orbs — hidden in light mode */}
      {!isLight && (
        <>
          <div className="absolute top-[-8%] right-[-4%] w-[420px] h-[420px] bg-[#778D7A]/10 rounded-full blur-[140px] pointer-events-none" />
          <div className="absolute bottom-[-12%] left-[18%] w-[520px] h-[520px] bg-[#D4C4A8]/8 rounded-full blur-[180px] pointer-events-none" />
        </>
      )}

      <CommandPalette />
      {/* Sidebar: controlled by hamburger toggle AND focusMode */}
      {showSidebar && <Sidebar />}

      <main className="flex flex-col flex-1 h-full min-w-0 z-0 relative">
        <Navbar />

        <div className="flex-1 overflow-y-auto w-full relative">
          <div className="max-w-4xl mx-auto py-12 px-8">
            <div className="mb-8">
              <input
                type="text"
                value={activeNote?.title || ""}
                onChange={handleTitleChange}
                placeholder={activeNote ? "Untitled Document" : "Select or create a note..."}
                disabled={!activeNoteId}
                style={{ color: isLight ? "var(--text-primary)" : undefined }}
                className="text-4xl font-serif font-bold bg-transparent border-none focus:outline-none w-full text-[#F4F1DE] placeholder:text-[#D4C4A8]/40 focus:placeholder:text-[#D4C4A8]/60 transition disabled:opacity-50"
              />
            </div>

            <div
              className="backdrop-blur-md rounded-2xl p-6 shadow-2xl min-h-[500px] cursor-text flex flex-col relative"
              style={{
                background: isLight ? "#F4F1DE" : "rgba(24,24,27,0.4)",
                border: `1px solid var(--border)`,
                boxShadow: isLight ? "0 18px 48px rgba(13,27,42,0.12)" : undefined,
              }}
            >
              <CollaborativeEditor />
            </div>
          </div>
        </div>
      </main>

      {/* Focus mode hides right panel */}
      {showRightPanel && <RightPanel />}
    </div>
  );
}
