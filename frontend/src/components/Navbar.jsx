import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Logo from "./Logo.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-base-300 bg-base-100/80 backdrop-blur sticky top-0 z-20">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-primary">
          <Logo />
          <span className="font-semibold tracking-tight text-base-content">
            Docu<span className="text-primary">Lens</span>
          </span>
        </Link>
        {user && (
          <nav className="flex items-center gap-1 sm:gap-3">
            <Link to="/" className="btn btn-ghost btn-sm">
              Scan
            </Link>
            <Link to="/library" className="btn btn-ghost btn-sm">
              Library
            </Link>
            <div className="dropdown dropdown-end">
              <button tabIndex={0} className="btn btn-ghost btn-sm gap-2">
                <span className="w-7 h-7 rounded-full bg-primary text-primary-content grid place-items-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase() || "U"}
                </span>
              </button>
              <ul
                tabIndex={0}
                className="dropdown-content menu bg-base-200 rounded-box shadow-lg w-44 mt-2 p-2"
              >
                <li className="menu-title text-xs truncate">{user.email}</li>
                <li>
                  <button onClick={handleLogout}>Sign out</button>
                </li>
              </ul>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
