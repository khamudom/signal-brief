import styles from "./settings.module.css";

const CATEGORIES = [
  { id: "ai-models", description: "Model releases, capabilities, context windows" },
  { id: "agents", description: "Agent orchestration, tools, memory, evaluation" },
  { id: "avatars", description: "AI companions, avatar platforms, character engines" },
  { id: "infrastructure", description: "Inference costs, GPUs, model hosting, open models" },
  { id: "competitors", description: "AI companion apps, productivity agents, conversational AI" },
  { id: "industry", description: "Acquisitions, platform shifts, policy changes" },
];

const SOURCES = [
  { name: "Latent Space", url: "https://www.latent.space/feed", category: "ai-models", note: "3-Source Rule" },
  { name: "OpenAI", url: "https://openai.com/news/rss.xml", category: "ai-models" },
  { name: "Anthropic", url: "https://www.anthropic.com/news/feed_anthropic.xml", category: "ai-models" },
  { name: "Google DeepMind", url: "https://deepmind.google/blog/feed.xml", category: "ai-models" },
  { name: "AI Deprecations", url: "https://deprecations.info/v1/feed.xml", category: "infrastructure" },
  { name: "Hacker News (AI agent)", url: "Algolia API: query=AI agent", category: "agents", note: "3-Source Rule" },
  { name: "Hacker News (AI avatar)", url: "Algolia API: query=AI avatar", category: "avatars" },
  { name: "Hacker News (digital human)", url: "Algolia API: query=digital human AI", category: "avatars" },
  { name: "Hacker News (AI reasoning)", url: "Algolia API: query=AI reasoning", category: "ai-models" },
  { name: "Hacker News (AI memory)", url: "Algolia API: query=AI memory", category: "agents" },
  { name: "Hacker News (GPU inference)", url: "Algolia API: query=GPU inference", category: "infrastructure" },
  { name: "Hacker News (model hosting)", url: "Algolia API: query=model hosting", category: "infrastructure" },
];

export default function SettingsPage() {
  return (
    <>
      <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 24 }}>
        Settings
      </h1>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Categories</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Category</th>
              <th>Description</th>
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>3-Source Rule</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 12 }}>
          Latent Space, Hacker News, and Ben&apos;s Bites (add RSS when available). 10 min/day.
        </p>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Luminora Signals</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginBottom: 12 }}>
          1. AI reasoning · 2. AI memory · 3. Avatar/digital human · 4. Agent frameworks · 5. Cost of inference
        </p>
      </section>
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>Sources</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Source</th>
              <th>URL / Query</th>
              <th>Category</th>
            </tr>
          </thead>
          <tbody>
            {SOURCES.map((s) => (
              <tr key={s.name + s.url}>
                <td>{s.name}</td>
                <td>
                  <code className={styles.code}>{s.url}</code>
                </td>
                <td>{s.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
