import { useEffect, useRef, useState } from 'react';
import {
  Link,
  Route,
  Routes,
  useNavigate
} from 'react-router-dom';

import {
  FiMessageSquare,
  FiPlus,
  FiSearch,
  FiSettings,
  FiSidebar,
  FiMoreHorizontal,
  FiEdit2,
  FiTrash2,
  FiArrowUp,
  FiCopy,
  FiRefreshCw,
  FiZap,
  FiCode,
  FiBookOpen,
  FiLayers,
  FiTool,
  FiSquare,
  FiX
} from 'react-icons/fi';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { useChat } from './ChatContext.jsx';


const prompts = [
  ['Explain JavaScript closures', 'Break down a tricky concept', FiBookOpen],
  ['Create a Python program', 'Turn an idea into code', FiCode],
  ['Prepare for a frontend interview', 'Practice common questions', FiZap],
  ['Explain data structures', 'Explore the fundamentals', FiLayers],
  ['Help me debug my code', 'Find and fix an issue', FiTool],
  ['Generate project ideas', 'Find your next inspiration', FiZap]
];


function Sidebar({ open, close }) {
  const {
    chats,
    active,
    setActive,
    newChat,
    rename,
    remove,
    prefs
  } = useChat();

  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [menu, setMenu] = useState(null);

  const navigate = useNavigate();

  function startNewChat() {
    newChat();
    navigate('/');
    close();
  }

  function selectChat(id) {
    setActive(id);
    navigate('/');
    close();
  }

  return (
    <>
      <div
        className={`scrim ${open ? 'visible' : ''}`}
        onClick={close}
      />

      <aside
        className={`sidebar ${collapsed ? 'collapsed' : ''} ${open ? 'open' : ''}`}
      >
        <div className="side-head">
          <Link
            to="/"
            className="brand"
            onClick={startNewChat}
          >
            <span className="brand-icon">
              <FiZap />
            </span>

            {!collapsed && (
              <>
                Intelli<span>Chat</span>
              </>
            )}
          </Link>

          <button
            className="icon"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
          >
            <FiSidebar />
          </button>

          <button
            className="icon close-side"
            onClick={close}
            aria-label="Close sidebar"
          >
            <FiX />
          </button>
        </div>

        <button
          className="new-chat"
          onClick={startNewChat}
        >
          <FiPlus />
          {!collapsed && 'New chat'}
        </button>

        {!collapsed && (
          <>
            <label className="side-search">
              <FiSearch />

              <input
                placeholder="Search conversations"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            <div className="side-label">
              CONVERSATIONS
            </div>

            <div className="history">
              {chats
                .filter((chat) =>
                  chat.title.toLowerCase().includes(search.toLowerCase())
                )
                .map((chat) => (
                  <div
                    className={`history-row ${active === chat.id ? 'selected' : ''}`}
                    key={chat.id}
                  >
                    <button
                      className="history-title"
                      onClick={() => selectChat(chat.id)}
                    >
                      <FiMessageSquare />
                      <span>{chat.title}</span>
                    </button>

                    <button
                      className="icon"
                      onClick={() =>
                        setMenu(menu === chat.id ? null : chat.id)
                      }
                      aria-label="Conversation options"
                    >
                      <FiMoreHorizontal />
                    </button>

                    {menu === chat.id && (
                      <div className="history-menu">
                        <button
                          onClick={() => {
                            const title = window.prompt(
                              'Rename conversation',
                              chat.title
                            );

                            if (title) {
                              rename(chat.id, title);
                            }

                            setMenu(null);
                          }}
                        >
                          <FiEdit2 />
                          Rename
                        </button>

                        <button
                          onClick={() => {
                            if (
                              window.confirm('Delete this conversation?')
                            ) {
                              remove(chat.id);
                            }

                            setMenu(null);
                          }}
                        >
                          <FiTrash2 />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                ))}

              {!chats.length && (
                <p className="history-empty">
                  Your conversations will appear here.
                </p>
              )}
            </div>
          </>
        )}

        <div className="side-bottom">
          <Link to="/settings" onClick={close}>
            <FiSettings />
            {!collapsed && 'Settings'}
          </Link>

          <div className="profile">
            <span>
              {prefs.name?.[0]?.toUpperCase() || 'G'}
            </span>

            {!collapsed && (
              <div>
                <b>{prefs.name || 'Guest'}</b>
                <small>Personal workspace</small>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}


function Message({ message, last, regenerate }) {
  const { prefs } = useChat();
  const [copied, setCopied] = useState(false);

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);

      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1500);
    } catch {
      window.alert('Clipboard access is unavailable.');
    }
  }

  return (
    <article className={`message ${message.role}`}>
      <div className="avatar">
        {message.role === 'assistant' ? (
          <FiZap />
        ) : (
          prefs.name?.[0]?.toUpperCase() || 'U'
        )}
      </div>

      <div className="message-content">
        <div className="message-name">
          {message.role === 'assistant'
            ? 'IntelliChat'
            : prefs.name || 'Guest'}

          {prefs.timestamps && (
            <small>
              {' '}
              {new Date(message.time).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </small>
          )}
        </div>

        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            pre: ({ children }) => (
              <div className="code-block">
                <button
                  onClick={() =>
                    copy(String(children?.props?.children || ''))
                  }
                >
                  <FiCopy />
                  {' '}Copy code
                </button>

                <pre>{children}</pre>
              </div>
            )
          }}
        >
          {message.text}
        </ReactMarkdown>

        <div className="message-actions">
          <button onClick={() => copy(message.text)}>
            <FiCopy />
            {copied ? 'Copied' : 'Copy'}
          </button>

          {message.role === 'assistant' && last && (
            <button onClick={regenerate}>
              <FiRefreshCw />
              Regenerate
            </button>
          )}
        </div>
      </div>
    </article>
  );
}


function Chat() {
  const {
    current,
    send,
    busy,
    error,
    stop,
    prefs
  } = useChat();

  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({
      behavior: 'smooth'
    });
  }, [current, busy, error]);

  function submit() {
    if (input.trim() && !busy) {
      send(input);
      setInput('');
    }
  }

  function handleKeyDown(event) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className={`chat-page font-${prefs.font}`}>
      <div className="chat-scroll">
        {!current?.messages.length ? (
          <div className="welcome">
            <div className="welcome-icon">
              <FiZap />
            </div>

            <div className="eyebrow">
              YOUR AI WORKSPACE
            </div>

            <h1>
              Hello! How can I help you today?
            </h1>

            <p>
              Ask a question, explore an idea, or work through
              a problem together.
            </p>

            <div className="suggestions">
              {prompts.map(([title, description, Icon]) => (
                <button
                  key={title}
                  onClick={() => send(title + '.')}
                  disabled={busy}
                >
                  <span>
                    <Icon />
                  </span>

                  <b>{title}</b>
                  <small>{description}</small>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="messages">
            {current.messages.map((message, index) => (
              <Message
                key={index}
                message={message}
                last={index === current.messages.length - 1}
                regenerate={() => send('', true)}
              />
            ))}

            {busy && (
              <div className="typing">
                <FiZap />
                <i />
                <i />
                <i />
                Generating response
              </div>
            )}

            <div ref={endRef} />
          </div>
        )}

        {error && (
          <div className="error-box" role="alert">
            {error}
          </div>
        )}
      </div>

      <div className="composer-wrap">
        <div className="composer">
          <textarea
            aria-label="Message"
            placeholder="Message IntelliChat..."
            value={input}
            rows={2}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          {busy ? (
            <button
              onClick={stop}
              aria-label="Stop waiting"
            >
              <FiSquare />
            </button>
          ) : (
            <button
              disabled={!input.trim()}
              onClick={submit}
              aria-label="Send message"
            >
              <FiArrowUp />
            </button>
          )}
        </div>

        <p>
          IntelliChat can make mistakes. Check important information.
        </p>
      </div>
    </div>
  );
}


function Settings() {
  const {
    prefs,
    setPrefs,
    clear
  } = useChat();

  return (
    <main className="settings">
      <div className="eyebrow">
        WORKSPACE PREFERENCES
      </div>

      <h1>Settings</h1>

      <p>
        Personalize your chat experience.
      </p>

      <section>
        <h2>Appearance</h2>

        <label>
          Theme

          <select
            value={prefs.theme}
            onChange={(event) =>
              setPrefs({
                ...prefs,
                theme: event.target.value
              })
            }
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>

        <label>
          Message font size

          <select
            value={prefs.font}
            onChange={(event) =>
              setPrefs({
                ...prefs,
                font: event.target.value
              })
            }
          >
            <option value="normal">Normal</option>
            <option value="large">Large</option>
            <option value="small">Small</option>
          </select>
        </label>
      </section>

      <section>
        <h2>Profile and chat</h2>

        <label>
          Display name

          <input
            value={prefs.name}
            onChange={(event) =>
              setPrefs({
                ...prefs,
                name: event.target.value
              })
            }
          />
        </label>

        <label className="check">
          <input
            type="checkbox"
            checked={prefs.timestamps}
            onChange={(event) =>
              setPrefs({
                ...prefs,
                timestamps: event.target.checked
              })
            }
          />

          Show timestamps
        </label>
      </section>

      <section>
        <h2>Conversation history</h2>

        <button
          className="danger"
          onClick={() => {
            if (
              window.confirm('Clear all conversations?')
            ) {
              clear();
            }
          }}
        >
          Clear chat history
        </button>
      </section>
    </main>
  );
}


export default function App() {
  const [open, setOpen] = useState(false);

  return (
    <div className="app">
      <Sidebar
        open={open}
        close={() => setOpen(false)}
      />

      <main className="workspace">
        <header className="chat-header">
          <button
            className="icon mobile-toggle"
            onClick={() => setOpen(true)}
            aria-label="Open sidebar"
          >
            <FiSidebar />
          </button>

          <span>IntelliChat</span>

          <Link
            to="/settings"
            className="icon"
            aria-label="Settings"
          >
            <FiSettings />
          </Link>
        </header>

        <Routes>
          <Route path="/" element={<Chat />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Chat />} />
        </Routes>
      </main>
    </div>
  );
}