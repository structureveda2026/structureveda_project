import { ExternalLink, Menu, PanelLeft, PanelLeftClose } from "lucide-react";

import { useAuth } from "@/context/AuthContext";
import HeaderSearch from "./header/HeaderSearch";
import "./header/header.css";

const WEBSITE_URL = import.meta.env.VITE_WEBSITE_URL || "https://vedastructure.com";

interface HeaderProps {
  onToggleMobile: () => void;
  onToggleCollapse: () => void;
  collapsed: boolean;
}

export default function Header({ onToggleMobile, onToggleCollapse, collapsed }: HeaderProps) {
  const { user } = useAuth();

  const name = user?.fullName || "Admin User";
  const role = user?.role === "admin" ? "Super Admin" : user?.role || "Admin";
  const collapseLabel = collapsed ? "Show full menu" : "Shrink menu";

  return (
    <header className="hd">
      <button type="button" onClick={onToggleMobile} className="hd-icon lg:hidden" aria-label="Open menu">
        <Menu size={23} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onToggleCollapse}
        className="hd-icon max-lg:hidden"
        aria-label={collapseLabel}
        title={collapseLabel}
      >
        {collapsed ? <PanelLeft size={21} aria-hidden="true" /> : <PanelLeftClose size={21} aria-hidden="true" />}
      </button>

      <HeaderSearch />

      <div className="hd-side">
        <a href={WEBSITE_URL} target="_blank" rel="noopener noreferrer" className="hd-site">
          View website
          <ExternalLink size={16} aria-hidden="true" />
        </a>
        <div className="hd-user">
          <span className="hd-avatar" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
          </span>
          <div>
            <strong>{name}</strong>
            <small>{role}</small>
          </div>
        </div>
      </div>
    </header>
  );
}