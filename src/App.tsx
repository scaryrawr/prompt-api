import { Suspense, lazy } from "react";
import { Link, NavLink, Route, Routes } from "react-router-dom";
import { makeStyles, shorthands } from "@fluentui/react-components";

const TechWriter = lazy(() => import("./TechWriter"));
const SentimentAnalysis = lazy(() => import("./SentimentAnalysis"));
const Chat = lazy(() => import("./Chat"));

const useStyles = makeStyles({
  container: {
    ...shorthands.padding("1rem"),
    maxWidth: "960px",
    margin: "0 auto",
  },
  nav: {
    display: "flex",
    gap: "1rem",
    alignItems: "center",
    ...shorthands.padding("0.75rem", "1rem"),
    borderBottom: "1px solid #eee",
    marginBottom: "1rem",
  },
  link: {
    color: "#444",
    textDecoration: "none",
    fontWeight: 500,
  },
  active: {
    color: "#0f6cbd",
    textDecoration: "underline",
  },
  grow: { flexGrow: 1 },
});

export function App() {
  const styles = useStyles();
  return (
    <div className={styles.container}>
      <nav className={styles.nav}>
        <Link to="/" className={styles.link}>
          Prompt API
        </Link>
        <div className={styles.grow} />
        <NavLink
          to="/chat"
          className={({ isActive }) =>
            `${styles.link} ${isActive ? styles.active : ""}`
          }
        >
          Chat
        </NavLink>
        <NavLink
          to="/writer"
          className={({ isActive }) =>
            `${styles.link} ${isActive ? styles.active : ""}`
          }
          end
        >
          Tech Writer
        </NavLink>
        <NavLink
          to="/sentiment"
          className={({ isActive }) =>
            `${styles.link} ${isActive ? styles.active : ""}`
          }
        >
          Sentiment Analysis
        </NavLink>
      </nav>

      <Suspense fallback={<div>Loading page…</div>}>
        <Routes>
          <Route path="/" element={<TechWriter />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/writer" element={<TechWriter />} />
          <Route path="/sentiment" element={<SentimentAnalysis />} />
          <Route path="*" element={<div>Page not found</div>} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default App;
