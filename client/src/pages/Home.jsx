import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="page">
      <section className="hero">
        <h1>Find open-source issues that match your skills</h1>
        <p>
          ContribMap is a personalized discovery and tracking layer for GitHub issues — not a replacement for GitHub.
          Choose your technologies, see ranked beginner-friendly work, bookmark it, and contribute on GitHub.
        </p>
        <div className="btn-row">
          <Link className="btn btn-primary" to={isAuthenticated ? '/discover' : '/register'}>
            Discover open-source issues
          </Link>
          {!isAuthenticated ? (
            <Link className="btn btn-ghost" to="/login">
              Sign in
            </Link>
          ) : (
            <Link className="btn btn-ghost" to="/saved">
              Saved issues
            </Link>
          )}
        </div>
      </section>
      <div className="grid-2">
        <article className="panel">
          <h2>How matching works</h2>
          <p>
            Scores are rule-based and explainable: skill overlap, difficulty fit, beginner labels, and recency. No AI
            API is required.
          </p>
        </article>
        <article className="panel">
          <h2>Track your next step</h2>
          <p>
            Bookmark an issue and mark it Interested, In Progress, or Completed. ContribMap never claims an issue for
            you — that happens on GitHub.
          </p>
        </article>
      </div>
    </div>
  );
}
