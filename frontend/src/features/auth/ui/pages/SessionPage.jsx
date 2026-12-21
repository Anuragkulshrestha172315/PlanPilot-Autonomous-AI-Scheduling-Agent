import { useEffect, useRef, useState } from "react";
import BrandMark from "../components/BrandMark.jsx";
import { useAuth } from "../../hooks/useAuth.js";
import {
  deleteConversation as deleteConversationRequest,
  fetchConversationMessages,
  fetchConversations,
  getConversationErrorMessage,
  renameConversation as renameConversationRequest,
} from "../../../conversations/api/conversationsApi.js";

const suggestions = [
  {
    title: "Plan my week",
    description: "Make room for what matters",
    prompt: "Help me plan a balanced week with time for focused work, exercise, and rest.",
    icon: "calendar",
  },
  {
    title: "Break down a goal",
    description: "Turn a big idea into small steps",
    prompt: "Help me break down a big goal into small, manageable steps.",
    icon: "sparkle",
  },
  {
    title: "Find a little focus",
    description: "Get unstuck and start moving",
    prompt: "I feel a little overwhelmed. Help me choose one thing to focus on next.",
    icon: "focus",
  },
];

function Icon({ name, className = "size-5" }) {
  const paths = {
    add: <><path d="M12 5v14M5 12h14" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2" /><path d="M7.5 3v4M16.5 3v4M3.5 10h17" /></>,
    chevron: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    edit: <><path d="M12 20h9" /><path d="m16.5 3.5 4 4L8 20H4v-4L16.5 3.5Z" /></>,
    focus: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3" /><path d="M12 1.5v3M22.5 12h-3M12 22.5v-3M1.5 12h3" /></>,
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    moon: <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.5 8.5 0 1 0 20.5 14.2Z" />,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.5 4.5" /></>,
    send: <><path d="m21 3-7.3 18-3.8-7.9L2 9.3 21 3Z" /><path d="M9.9 13.1 21 3" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a7.9 7.9 0 0 1-1.5.9l-.2 1.5h-2.2l-.3-1.5a7.9 7.9 0 0 1-1.6-.6l-1.3.8-1.6-1.5.8-1.3a7.9 7.9 0 0 1-.6-1.6l-1.5-.3v-2.2l1.5-.3a7.9 7.9 0 0 1 .6-1.6l-.8-1.3 1.5-1.6 1.3.8a7.9 7.9 0 0 1 1.6-.6l.3-1.5h2.2l.3 1.5a7.9 7.9 0 0 1 1.6.6l1.3-.8 1.6 1.5-.8 1.3a7.9 7.9 0 0 1 .6 1.6l1.5.3v2.2l-1.5.3a7.9 7.9 0 0 1-.6 1.6Z" /></>,
    sparkle: <><path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-.8 14H5.8L5 6" /><path d="M10 11v5m4-5v5" /></>,
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {paths[name]}
    </svg>
  );
}

function getErrorMessage(responseData) {
  return responseData?.message || "We couldn't send that message. Please try again.";
}

async function sendMessage({ content, conversationId, accessToken, onConversation, onChunk }) {
  const response = await fetch("/api/v1/conversations", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ content, ...(conversationId ? { conversation: conversationId } : {}) }),
  });

  if (!response.ok) {
    let responseData;
    try {
      responseData = await response.json();
    } catch {
      responseData = null;
    }
    throw new Error(getErrorMessage(responseData));
  }

  if (!response.body) {
    throw new Error("The chat service returned an empty response.");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done });
    const events = buffer.split("\n\n");
    buffer = events.pop() || "";

    for (const event of events) {
      const dataLine = event.split("\n").find((line) => line.startsWith("data: "));
      if (!dataLine) continue;

      const data = JSON.parse(dataLine.slice(6));
      if (data.conversationId) onConversation(data);
      if (typeof data.chunks === "string") onChunk(data.chunks);
    }

    if (done) break;
  }
}

export default function SessionPage() {
  const { user, accessToken, logout } = useAuth();
  const [theme, setTheme] = useState(() => localStorage.getItem("downbot-theme") || "light");
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [historyError, setHistoryError] = useState("");
  const [deletingConversationId, setDeletingConversationId] = useState(null);
  const [editingConversationId, setEditingConversationId] = useState(null);
  const [editedTitle, setEditedTitle] = useState("");
  const [renamingConversationId, setRenamingConversationId] = useState(null);
  const selectionRequestRef = useRef(0);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState("");
  const textareaRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("downbot-theme", theme);
  }, [theme]);

  useEffect(() => {
    let active = true;
    fetchConversations(accessToken)
      .then((items) => {
        if (active) setConversations(items);
      })
      .catch((requestError) => {
        if (active) setHistoryError(getConversationErrorMessage(requestError));
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        setSidebarOpen(true);
      }
    }

    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  function startNewChat() {
    selectionRequestRef.current += 1;
    setMessages([]);
    setConversationId(null);
    setInput("");
    setError("");
    setSearchOpen(false);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  async function selectConversation(conversation) {
    const requestId = ++selectionRequestRef.current;
    setConversationId(conversation.id);
    setError("");
    setSidebarOpen(false);
    setHistoryError("");
    if (conversation.loaded) {
      setMessages(conversation.messages);
      return;
    }

    setMessages([]);
    try {
      const loadedMessages = await fetchConversationMessages(conversation.id, accessToken);
      if (requestId !== selectionRequestRef.current) return;
      setMessages(loadedMessages);
      setConversations((current) => current.map((item) => (
        item.id === conversation.id
          ? { ...item, messages: loadedMessages, loaded: true }
          : item
      )));
    } catch (requestError) {
      if (requestId === selectionRequestRef.current) {
        setHistoryError(getConversationErrorMessage(requestError));
      }
    }
  }

  async function handleDeleteConversation(event, conversation) {
    event.stopPropagation();
    setDeletingConversationId(conversation.id);
    setHistoryError("");
    try {
      await deleteConversationRequest(conversation.id, accessToken);
      setConversations((current) => current.filter((item) => item.id !== conversation.id));
      if (conversationId === conversation.id) {
        startNewChat();
      }
    } catch (requestError) {
      setHistoryError(getConversationErrorMessage(requestError));
    } finally {
      setDeletingConversationId(null);
    }
  }

  function startEditingConversation(event, conversation) {
    event.stopPropagation();
    setEditingConversationId(conversation.id);
    setEditedTitle(conversation.title || "");
    setHistoryError("");
  }

  function cancelEditingConversation() {
    setEditingConversationId(null);
    setEditedTitle("");
  }

  async function handleRenameConversation(event, conversation) {
    event.preventDefault();
    const title = editedTitle.trim();
    if (!title) {
      setHistoryError("Chat title cannot be empty.");
      return;
    }

    if (title === conversation.title) {
      cancelEditingConversation();
      return;
    }

    setRenamingConversationId(conversation.id);
    setHistoryError("");
    try {
      const updatedConversation = await renameConversationRequest(
        conversation.id,
        title,
        accessToken,
      );
      setConversations((current) => current.map((item) => (
        item.id === conversation.id
          ? { ...item, title: updatedConversation.title }
          : item
      )));
      cancelEditingConversation();
    } catch (requestError) {
      setHistoryError(getConversationErrorMessage(requestError));
    } finally {
      setRenamingConversationId(null);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const content = input.trim();
    if (!content || isSending) return;

    const userMessage = { role: "user", content };
    const assistantMessage = { role: "assistant", content: "" };
    const nextMessages = [...messages, userMessage, assistantMessage];
    let activeConversationId = conversationId;
    let assistantContent = "";
    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsSending(true);

    try {
      await sendMessage({
        content,
        conversationId,
        accessToken,
        onConversation: (conversation) => {
          activeConversationId = conversation.conversationId;
          setConversationId(conversation.conversationId);
          setConversations((current) => {
            const existing = current.find((item) => item.id === conversation.conversationId);
            if (existing) {
              return current.map((item) => item.id === conversation.conversationId
                ? { ...item, messages: nextMessages, loaded: true }
                : item);
            }
            return [{
              id: conversation.conversationId,
              title: conversation.title,
              messages: nextMessages,
              loaded: true,
            }, ...current];
          });
        },
        onChunk: (chunk) => {
          assistantContent += chunk;
          setMessages((current) => current.map((message, index) => (
            index === current.length - 1
              ? { ...message, content: message.content + chunk }
              : message
          )));
          setConversations((current) => current.map((item) => (
            item.id === activeConversationId
              ? {
                  ...item,
                  messages: [...nextMessages.slice(0, -1), { ...assistantMessage, content: assistantContent }],
                }
              : item
          )));
        },
      });
      setConversations((current) => current.map((item) => (
        item.id === activeConversationId
          ? {
              ...item,
              messages: [...nextMessages.slice(0, -1), { ...assistantMessage, content: assistantContent }],
            }
          : item
      )));
    } catch (requestError) {
      setMessages((current) => current.slice(0, -1));
      setInput(content);
      setError(requestError.message);
    } finally {
      setIsSending(false);
    }
  }

  function handleInputKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const firstName = user?.name?.trim().split(/\s+/)[0] || "there";
  const visibleConversations = conversations.filter((conversation) => (
    conversation.title?.toLowerCase().includes(searchTerm.toLowerCase())
  ));

  return (
    <main className="flex h-screen min-h-[560px] overflow-hidden bg-[var(--surface)] text-[var(--text-primary)]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
        />
      )}

      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[280px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--page-bg)] px-3 py-4 transition-transform md:static md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-2">
          <BrandMark />
          <button type="button" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--surface)] md:hidden">
            <Icon name="close" />
          </button>
        </div>

        <button
          type="button"
          onClick={startNewChat}
          className="mt-8 flex h-11 items-center gap-3 rounded-xl bg-[var(--button-bg)] px-3.5 text-sm font-semibold text-[var(--button-text)] transition hover:bg-[var(--button-hover)]"
        >
          <Icon name="add" className="size-[18px]" />
          New chat
          <span className="ml-auto rounded-md border border-white/20 px-1.5 py-0.5 text-[10px] font-medium text-white/75">⌘ K</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSearchOpen((open) => !open);
            setSearchTerm("");
          }}
          className="mt-2 flex h-10 items-center gap-3 rounded-xl px-3.5 text-sm text-[var(--text-secondary)] transition hover:bg-[var(--surface)] hover:text-[var(--text-primary)]"
        >
          <Icon name="search" className="size-[18px]" />
          Search chats
          <span className="ml-auto text-xs text-[var(--text-muted)]">⌘ K</span>
        </button>
        {searchOpen && (
          <input
            autoFocus
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Search conversations"
            aria-label="Search conversations"
            className="mx-1 mt-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
        )}

        {historyError && (
        <p role="alert" className="mx-1 mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">
          {historyError}
        </p>
        )}

        <div className="mt-8 flex items-center justify-between px-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--text-muted)]">Recent</p>
        </div>
        <nav aria-label="Recent conversations" className="mt-2 flex-1 space-y-1 overflow-y-auto">
          {visibleConversations.length ? visibleConversations.map((conversation) => (
            <div
              key={conversation.id}
              className={`group flex items-center rounded-lg transition hover:bg-[var(--surface)] ${conversationId === conversation.id ? "bg-[var(--surface)]" : ""}`}
            >
              {editingConversationId === conversation.id ? (
                <form onSubmit={(event) => handleRenameConversation(event, conversation)} className="flex min-w-0 flex-1 items-center gap-1 p-1">
                  <input
                    autoFocus
                    aria-label="Chat title"
                    maxLength={60}
                    value={editedTitle}
                    onChange={(event) => setEditedTitle(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") cancelEditingConversation();
                    }}
                    className="min-w-0 flex-1 rounded-md border border-[var(--border-hover)] bg-[var(--surface)] px-2 py-1.5 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    aria-label="Save chat title"
                    title="Save"
                    disabled={renamingConversationId === conversation.id || !editedTitle.trim()}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-[var(--accent)] transition hover:bg-[var(--accent-soft)] disabled:opacity-40"
                  >
                    <Icon name="check" className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel title editing"
                    title="Cancel"
                    onClick={cancelEditingConversation}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--page-bg)]"
                  >
                    <Icon name="close" className="size-4" />
                  </button>
                </form>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => selectConversation(conversation)}
                    className={`flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${conversationId === conversation.id ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)]"}`}
                  >
                    <span className="size-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                    <span className="truncate">{conversation.title || "New conversation"}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Rename ${conversation.title || "conversation"}`}
                    title="Rename chat"
                    onClick={(event) => startEditingConversation(event, conversation)}
                    className="grid size-8 shrink-0 place-items-center rounded-lg text-[var(--text-muted)] opacity-0 transition hover:bg-[var(--page-bg)] hover:text-[var(--text-primary)] focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] group-hover:opacity-100"
                  >
                    <Icon name="edit" className="size-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${conversation.title || "conversation"}`}
                    title="Delete chat"
                    disabled={deletingConversationId === conversation.id}
                    onClick={(event) => handleDeleteConversation(event, conversation)}
                    className="mr-1 grid size-8 shrink-0 place-items-center rounded-lg text-[var(--text-muted)] opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] group-hover:opacity-100 disabled:cursor-wait disabled:opacity-50"
                  >
                    <Icon name="trash" className="size-4" />
                  </button>
                </>
              )}
            </div>
          )) : (
            <p className="px-3 py-2 text-sm leading-6 text-[var(--text-muted)]">Your conversations will appear here.</p>
          )}
        </nav>

        <div className="border-t border-[var(--border)] pt-3">
          <button
            type="button"
            onClick={() => setPreferencesOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-[var(--surface)]"
          >
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent)]">
              {firstName.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-[var(--text-primary)]">{user?.name}</span>
              <span className="block truncate text-xs text-[var(--text-muted)]">Free plan</span>
            </span>
            <Icon name="settings" className="size-[18px] text-[var(--text-muted)]" />
          </button>
        </div>
      </aside>

      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-[var(--border)] px-4 sm:px-7">
          <div className="flex items-center gap-3">
            <button type="button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-[var(--text-secondary)] hover:bg-[var(--page-bg)] md:hidden">
              <Icon name="menu" />
            </button>
            <button type="button" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold transition hover:bg-[var(--page-bg)]">
              Downbot
              <Icon name="chevron" className="size-4 rotate-90 text-[var(--text-muted)]" />
            </button>
            <span className="hidden text-[var(--border-hover)] sm:inline">/</span>
            <span className="hidden text-sm text-[var(--text-secondary)] sm:inline">A space to think clearly</span>
          </div>
          <button
            type="button"
            onClick={() => setPreferencesOpen(true)}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--page-bg)] hover:text-[var(--text-primary)]"
          >
            <Icon name="settings" className="size-[18px]" />
            <span className="hidden sm:inline">Preferences</span>
          </button>
        </header>

        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8 pt-12">
              <div className="mb-7 grid size-12 place-items-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon name="sparkle" className="size-6" />
              </div>
              <p className="text-sm font-medium text-[var(--accent)]">A calmer way to plan</p>
              <h1 className="mt-2 text-center text-3xl font-semibold tracking-[-0.045em] text-[var(--text-primary)] sm:text-[40px]">
                Good to see you, {firstName}.
              </h1>
              <p className="mt-3 max-w-md text-center text-sm leading-6 text-[var(--text-secondary)] sm:text-base">
                What would you like to make space for today?
              </p>

              <div className="mt-9 grid w-full max-w-3xl gap-3 sm:grid-cols-3">
                {suggestions.map((suggestion) => (
                  <button
                    type="button"
                    key={suggestion.title}
                    onClick={() => {
                      setInput(suggestion.prompt);
                      textareaRef.current?.focus();
                    }}
                    className="group rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 text-left transition hover:-translate-y-0.5 hover:border-[var(--border-hover)] hover:shadow-[0_8px_24px_var(--shadow)]"
                  >
                    <span className="grid size-9 place-items-center rounded-xl bg-[var(--page-bg)] text-[var(--accent)] transition group-hover:bg-[var(--accent-soft)]">
                      <Icon name={suggestion.icon} className="size-[18px]" />
                    </span>
                    <span className="mt-4 block text-sm font-semibold text-[var(--text-primary)]">{suggestion.title}</span>
                    <span className="mt-1 block text-xs leading-5 text-[var(--text-secondary)]">{suggestion.description}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto w-full max-w-3xl flex-1 px-5 pb-8 pt-8 sm:px-8 sm:pt-12">
              <div className="space-y-8">
                {messages.map((message, index) => (
                  <article key={`${message.role}-${index}`} className={`flex gap-4 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                    {message.role === "assistant" && (
                      <span className="mt-1 grid size-8 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent)]">
                        <Icon name="sparkle" className="size-4" />
                      </span>
                    )}
                    <div className={`max-w-[85%] whitespace-pre-wrap text-[15px] leading-7 ${message.role === "user" ? "rounded-2xl bg-[var(--page-bg)] px-5 py-3.5" : "pt-1 text-[var(--text-primary)]"}`}>
                      {message.content || (isSending && <span className="animate-pulse text-[var(--text-muted)]">Thinking…</span>)}
                    </div>
                  </article>
                ))}
                <div ref={bottomRef} />
              </div>
            </div>
          )}

          <div className="sticky bottom-0 w-full bg-gradient-to-t from-[var(--surface)] via-[var(--surface)] to-transparent px-4 pb-4 pt-5 sm:px-8 sm:pb-6">
            <div className="mx-auto max-w-3xl">
              {error && (
                <div role="alert" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
                  <span>{error}</span>
                  <button type="button" aria-label="Dismiss error" onClick={() => setError("")} className="shrink-0 rounded p-0.5 opacity-70 hover:opacity-100">
                    <Icon name="close" className="size-4" />
                  </button>
                </div>
              )}
              <form onSubmit={handleSubmit} className="rounded-[24px] border border-[var(--border-hover)] bg-[var(--surface)] px-4 pt-3 shadow-[0_8px_32px_var(--shadow)] transition focus-within:border-[var(--accent)] focus-within:shadow-[0_10px_36px_var(--shadow)] sm:px-5">
                <label htmlFor="chat-input" className="sr-only">Message Downbot</label>
                <textarea
                  id="chat-input"
                  ref={textareaRef}
                  rows={2}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Message Downbot…"
                  className="max-h-40 min-h-[52px] w-full resize-none bg-transparent py-2 text-sm leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                />
                <div className="flex items-center justify-between border-t border-[var(--border)] py-2.5">
                  <span className="text-xs text-[var(--text-muted)]">Thoughtful planning, one step at a time</span>
                  <button
                    type="submit"
                    disabled={!input.trim() || isSending}
                    aria-label="Send message"
                    className="grid size-9 place-items-center rounded-xl bg-[var(--button-bg)] text-[var(--button-text)] transition hover:bg-[var(--button-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Icon name="send" className="size-[17px]" />
                  </button>
                </div>
              </form>
              <p className="mt-3 text-center text-[11px] text-[var(--text-muted)]">
                Downbot can make mistakes. Check important information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {preferencesOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setPreferencesOpen(false);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="preferences-title" className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-[var(--accent)]">Your space</p>
                <h2 id="preferences-title" className="mt-1 text-2xl font-semibold tracking-tight">Preferences</h2>
              </div>
              <button type="button" aria-label="Close preferences" onClick={() => setPreferencesOpen(false)} className="rounded-lg p-2 text-[var(--text-secondary)] transition hover:bg-[var(--page-bg)]">
                <Icon name="close" />
              </button>
            </div>

            <div className="mt-8">
              <h3 className="text-sm font-semibold">Appearance</h3>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">Choose how Downbot looks on this device.</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {[
                  { id: "light", label: "Light", icon: "sun" },
                  { id: "dark", label: "Dark", icon: "moon" },
                ].map((option) => (
                  <button
                    type="button"
                    key={option.id}
                    onClick={() => setTheme(option.id)}
                    aria-pressed={theme === option.id}
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${theme === option.id ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]" : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-hover)]"}`}
                  >
                    <Icon name={option.icon} className="size-[18px]" />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-7 border-t border-[var(--border)] pt-5">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">{user?.email}</p>
              <button
                type="button"
                onClick={async () => {
                  const signedOut = await logout();
                  if (signedOut) setPreferencesOpen(false);
                }}
                className="mt-5 w-full rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold text-[var(--text-primary)] transition hover:border-[var(--border-hover)] hover:bg-[var(--page-bg)]"
              >
                Sign out
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
