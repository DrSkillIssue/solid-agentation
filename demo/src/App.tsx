import { createSignal, onMount, onCleanup, For, Show } from "solid-js"
import { Agentation } from "solid-agentation"

function Header() {
  return (
    <header style={{
      "background": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      "color": "#fff",
      "padding": "3rem 2rem",
      "text-align": "center",
    }}>
      <h1 style={{ "font-size": "2.5rem", "margin": "0 0 0.5rem" }}>Agentation Demo</h1>
      <p style={{ "opacity": "0.85", "font-size": "1.1rem", "margin": "0" }}>
        Click the toolbar in the bottom-right to start annotating
      </p>
    </header>
  )
}

function Card(props: { title: string; children: any }) {
  return (
    <div style={{
      "background": "#fff",
      "border-radius": "12px",
      "padding": "1.5rem",
      "box-shadow": "0 1px 3px rgba(0,0,0,0.08), 0 4px 12px rgba(0,0,0,0.04)",
      "border": "1px solid rgba(0,0,0,0.06)",
    }}>
      <h3 style={{ "margin": "0 0 1rem", "font-size": "1.1rem" }}>{props.title}</h3>
      {props.children}
    </div>
  )
}

function FormSection() {
  const [name, setName] = createSignal("")
  const [email, setEmail] = createSignal("")
  const [plan, setPlan] = createSignal("free")

  const inputStyle = {
    "width": "100%",
    "padding": "0.6rem 0.75rem",
    "border": "1px solid #d1d5db",
    "border-radius": "8px",
    "font-size": "0.9rem",
    "box-sizing": "border-box" as const,
    "outline": "none",
  }

  return (
    <Card title="Form Elements">
      <div style={{ "display": "flex", "flex-direction": "column", "gap": "0.75rem" }}>
        <input
          style={inputStyle}
          placeholder="Your name"
          value={name()}
          onInput={(e) => setName(e.currentTarget.value)}
        />
        <input
          style={inputStyle}
          type="email"
          placeholder="Email address"
          value={email()}
          onInput={(e) => setEmail(e.currentTarget.value)}
        />
        <select
          style={{ ...inputStyle, "cursor": "pointer" }}
          value={plan()}
          onChange={(e) => setPlan(e.currentTarget.value)}
        >
          <option value="free">Free Plan</option>
          <option value="pro">Pro Plan - $19/mo</option>
          <option value="enterprise">Enterprise - Contact Us</option>
        </select>
        <button style={{
          "padding": "0.6rem 1.25rem",
          "background": "#4f46e5",
          "color": "#fff",
          "border": "none",
          "border-radius": "8px",
          "font-size": "0.9rem",
          "cursor": "pointer",
          "font-weight": "500",
        }}>
          Submit
        </button>
      </div>
    </Card>
  )
}

function TableSection() {
  const data = [
    { name: "Alice", role: "Engineer", status: "Active" },
    { name: "Bob", role: "Designer", status: "Away" },
    { name: "Charlie", role: "PM", status: "Active" },
    { name: "Diana", role: "Engineer", status: "Offline" },
  ]

  const cellStyle = { "padding": "0.6rem 1rem", "border-bottom": "1px solid #f0f0f0" }
  const headerStyle = { ...cellStyle, "font-weight": "600", "background": "#f8f9fa", "text-align": "left" as const }

  return (
    <Card title="Data Table">
      <table style={{ "width": "100%", "border-collapse": "collapse", "font-size": "0.9rem" }}>
        <thead>
          <tr>
            <th style={headerStyle}>Name</th>
            <th style={headerStyle}>Role</th>
            <th style={headerStyle}>Status</th>
          </tr>
        </thead>
        <tbody>
          <For each={data}>
            {(row) => (
              <tr>
                <td style={cellStyle}>{row.name}</td>
                <td style={cellStyle}>{row.role}</td>
                <td style={cellStyle}>
                  <span style={{
                    "display": "inline-block",
                    "padding": "0.15rem 0.5rem",
                    "border-radius": "9999px",
                    "font-size": "0.75rem",
                    "font-weight": "500",
                    "background": row.status === "Active" ? "#dcfce7" : row.status === "Away" ? "#fef3c7" : "#f3f4f6",
                    "color": row.status === "Active" ? "#166534" : row.status === "Away" ? "#92400e" : "#6b7280",
                  }}>
                    {row.status}
                  </span>
                </td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </Card>
  )
}

function DropdownSection() {
  const [open, setOpen] = createSignal(false)
  const [selected, setSelected] = createSignal("Select an option...")
  const options = ["Dashboard", "Profile Settings", "Notifications", "Billing", "API Keys", "Sign Out"]
  let containerRef: HTMLDivElement | undefined

  // Close on click outside — this is how real dropdowns work
  onMount(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (open() && containerRef && !containerRef.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    onCleanup(() => document.removeEventListener("mousedown", handleClickOutside))
  })

  return (
    <Card title="Dropdown Menu (z-index test)">
      <div ref={containerRef} style={{ "position": "relative" }}>
        <button
          onClick={() => setOpen(!open())}
          style={{
            "width": "100%",
            "padding": "0.6rem 0.75rem",
            "border": "1px solid #d1d5db",
            "border-radius": "8px",
            "background": "#fff",
            "cursor": "pointer",
            "font-size": "0.9rem",
            "text-align": "left",
            "display": "flex",
            "justify-content": "space-between",
            "align-items": "center",
          }}
        >
          <span>{selected()}</span>
          <span style={{ "transform": open() ? "rotate(180deg)" : "rotate(0deg)", "transition": "transform 0.2s" }}>▾</span>
        </button>

        <Show when={open()}>
          <div style={{
            "position": "absolute",
            "top": "calc(100% + 4px)",
            "left": "0",
            "right": "0",
            "background": "#fff",
            "border": "1px solid #e5e7eb",
            "border-radius": "8px",
            "box-shadow": "0 4px 16px rgba(0,0,0,0.12), 0 1px 4px rgba(0,0,0,0.06)",
            "z-index": "50",
            "overflow": "hidden",
          }}>
            <For each={options}>
              {(option) => (
                <button
                  onClick={() => { setSelected(option); setOpen(false) }}
                  style={{
                    "width": "100%",
                    "padding": "0.6rem 0.75rem",
                    "border": "none",
                    "background": selected() === option ? "#f3f4f6" : "#fff",
                    "cursor": "pointer",
                    "font-size": "0.9rem",
                    "text-align": "left",
                    "color": option === "Sign Out" ? "#dc2626" : "#374151",
                    "font-weight": selected() === option ? "500" : "400",
                  }}
                >
                  {option}
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>

      <div style={{ "margin-top": "1rem" }}>
        <p style={{ "font-size": "0.85rem", "color": "#6b7280" }}>
          This dropdown renders at z-index 50. Open it, then try annotating individual menu items while it's open.
        </p>
      </div>
    </Card>
  )
}

function MediaSection() {
  return (
    <Card title="Media & Images">
      <div style={{ "display": "grid", "grid-template-columns": "1fr 1fr", "gap": "1rem" }}>
        <div
          role="img"
          aria-label="Sample landscape"
          style={{ "width": "100%", "border-radius": "8px", "aspect-ratio": "16/10", "background": "linear-gradient(135deg, #74b9ff 0%, #0984e3 50%, #6c5ce7 100%)" }}
        />
        <div
          role="img"
          aria-label="Sample architecture"
          style={{ "width": "100%", "border-radius": "8px", "aspect-ratio": "16/10", "background": "linear-gradient(135deg, #fd79a8 0%, #e17055 50%, #fdcb6e 100%)" }}
        />
      </div>
    </Card>
  )
}

function TextSection() {
  return (
    <Card title="Typography & Text">
      <h2 style={{ "margin": "0 0 0.5rem" }}>Heading Level 2</h2>
      <h4 style={{ "margin": "0 0 0.75rem", "color": "#6b7280" }}>Subtitle with muted color</h4>
      <p style={{ "line-height": "1.6", "color": "#374151", "margin": "0 0 1rem" }}>
        This is a paragraph of sample text that demonstrates how the annotation toolbar works with
        longer content. You can select any text here and leave feedback about typography, spacing,
        or content quality. The toolbar captures computed styles, DOM paths, and context automatically.
      </p>
      <blockquote style={{
        "border-left": "3px solid #4f46e5",
        "padding": "0.75rem 1rem",
        "margin": "0 0 1rem",
        "background": "#f8f7ff",
        "border-radius": "0 8px 8px 0",
        "color": "#4338ca",
        "font-style": "italic",
      }}>
        "Design is not just what it looks like and feels like. Design is how it works." — Steve Jobs
      </blockquote>
      <ul style={{ "padding-left": "1.25rem", "color": "#374151", "line-height": "1.8" }}>
        <li>First item in the list</li>
        <li>Second item with <strong>bold text</strong></li>
        <li>Third item with <a href="#" style={{ "color": "#4f46e5" }}>a link</a></li>
      </ul>
    </Card>
  )
}

function NavSection() {
  const [active, setActive] = createSignal("dashboard")
  const items = ["dashboard", "projects", "team", "settings"]

  return (
    <Card title="Navigation">
      <nav style={{ "display": "flex", "gap": "0.25rem", "background": "#f3f4f6", "padding": "0.25rem", "border-radius": "10px" }}>
        <For each={items}>
          {(item) => (
            <button
              onClick={() => setActive(item)}
              style={{
                "padding": "0.5rem 1rem",
                "border": "none",
                "border-radius": "8px",
                "cursor": "pointer",
                "font-size": "0.85rem",
                "font-weight": "500",
                "text-transform": "capitalize",
                "background": active() === item ? "#fff" : "transparent",
                "color": active() === item ? "#111" : "#6b7280",
                "box-shadow": active() === item ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
              }}
            >
              {item}
            </button>
          )}
        </For>
      </nav>
    </Card>
  )
}

function InteractiveSection() {
  const [count, setCount] = createSignal(0)
  const [toggled, setToggled] = createSignal(false)

  return (
    <Card title="Interactive Elements">
      <div style={{ "display": "flex", "flex-direction": "column", "gap": "1rem" }}>
        <div style={{ "display": "flex", "align-items": "center", "gap": "1rem" }}>
          <button
            onClick={() => setCount(c => c - 1)}
            style={{ "width": "36px", "height": "36px", "border-radius": "8px", "border": "1px solid #d1d5db", "background": "#fff", "cursor": "pointer", "font-size": "1.1rem" }}
          >-</button>
          <span style={{ "font-size": "1.5rem", "font-weight": "600", "min-width": "3rem", "text-align": "center" }}>{count()}</span>
          <button
            onClick={() => setCount(c => c + 1)}
            style={{ "width": "36px", "height": "36px", "border-radius": "8px", "border": "1px solid #d1d5db", "background": "#fff", "cursor": "pointer", "font-size": "1.1rem" }}
          >+</button>
        </div>

        <label style={{ "display": "flex", "align-items": "center", "gap": "0.5rem", "cursor": "pointer" }}>
          <input type="checkbox" checked={toggled()} onChange={() => setToggled(t => !t)} />
          <span>Toggle feature ({toggled() ? "enabled" : "disabled"})</span>
        </label>

        <Show when={toggled()}>
          <div style={{ "padding": "0.75rem", "background": "#ecfdf5", "border-radius": "8px", "color": "#065f46", "font-size": "0.9rem" }}>
            Feature is now enabled! This content appeared dynamically.
          </div>
        </Show>
      </div>
    </Card>
  )
}

export default function App() {
  const [log, setLog] = createSignal<string[]>([])
  const addLog = (msg: string) => setLog(prev => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev].slice(0, 20))

  return (
    <div style={{
      "min-height": "100vh",
      "background": "#f5f5f7",
      "font-family": "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    }}>
      <Header />

      <main style={{ "max-width": "1000px", "margin": "0 auto", "padding": "2rem" }}>
        <div style={{ "display": "grid", "grid-template-columns": "1fr 1fr", "gap": "1.5rem" }}>
          <TextSection />
          <FormSection />
          <NavSection />
          <InteractiveSection />
          <DropdownSection />
          <TableSection />
          <MediaSection />
        </div>

        <Show when={log().length > 0}>
          <div style={{ "margin-top": "2rem" }}>
            <Card title="Event Log">
              <div style={{ "font-family": "monospace", "font-size": "0.8rem", "max-height": "200px", "overflow-y": "auto" }}>
                <For each={log()}>
                  {(entry) => <div style={{ "padding": "0.25rem 0", "border-bottom": "1px solid #f0f0f0", "color": "#6b7280" }}>{entry}</div>}
                </For>
              </div>
            </Card>
          </div>
        </Show>
      </main>

      <footer style={{ "text-align": "center", "padding": "2rem", "color": "#9ca3af", "font-size": "0.85rem" }}>
        Agentation SolidJS Demo — Scroll down for more content
      </footer>

      <div style={{ "height": "50vh", "background": "linear-gradient(to bottom, #f5f5f7, #e5e7eb)" }} />

      <Agentation
        onAnnotationAdd={(a) => addLog(`Added: "${a.comment}" on ${a.element}`)}
        onAnnotationDelete={(a) => addLog(`Deleted: "${a.comment}"`)}
        onAnnotationUpdate={(a) => addLog(`Updated: "${a.comment}"`)}
        onAnnotationsClear={(anns) => addLog(`Cleared ${anns.length} annotations`)}
        onCopy={(md) => addLog(`Copied ${md.length} chars`)}
      />
    </div>
  )
}
