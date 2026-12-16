import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="page">
      <div className="panel">
        <h1>Page not found</h1>
        <p>That route is not part of ContribMap.</p>
        <Link className="btn btn-primary" to="/">
          Back home
        </Link>
      </div>
    </div>
  );
}
