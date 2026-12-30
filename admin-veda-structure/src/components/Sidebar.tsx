import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { BookOpen, LogOut, Plus, RotateCcw, X } from "lucide-react";
import NavIcon, { type NavIconName } from "./sidebar/NavIcon";
import { NAV_GROUPS, WEBSITE_GROUP, isUnder, type NavGroup } from "./sidebar/navItems";
import "./sidebar/sidebar.css";
import LibrarySectionService from "../modules/library/services/librarySection.service";
import ConfirmDialog from "./ConfirmDialog";

interface LibrarySubItem {
  id?: string;
  slug?: string;
  label: string;
  path: string;
  aliases?: string[];
  isCustom?: boolean;
  contentType?: string;
}

/** Library pages every admin has. Sections added by the admin follow them. */
const DEFAULT_SCRIPTURE_ITEMS: LibrarySubItem[] = [
  {
    label: "Vedas",
    path: "/admin/library/vedas",
    aliases: ["/admin/vedas"],
  },
  // ── Mantra & Stotra ──────────────────────────────────
  {
    label: "Mantra",
    path: "/admin/library/mantra-branches",
    aliases: ["/admin/mantra-branches"],
    contentType: "mantra",
  },
  {
    label: "Sukti",
    path: "/admin/library/sukti-branches",
    aliases: ["/admin/sukti-branches"],
    contentType: "sukti",
  },
  {
    label: "Stotra",
    path: "/admin/library/stotra-branches",
    aliases: ["/admin/stotra-branches"],
    contentType: "stotra",
  },
];

/**
 * Editorial / Articles under Library
 */
const ARTICLE_LIBRARY_ITEMS: LibrarySubItem[] = [
  {
    label: "Blog Posts",
    path: "/admin/library/blogs",
    aliases: ["/admin/blogs"],
  },
];

/**
 * Quick presets for adding common library sections
 */
const PRESET_LIBRARY_SUGGESTIONS = [
  { name: "Sukti", path: "/admin/library/sukti-branches" },
  { name: "Stuti", path: "/admin/library/stotra-branches?type=stuti" },
  { name: "Kavach", path: "/admin/library/stotra-branches?type=kavach" },
  { name: "Chalisa", path: "/admin/library/stotra-branches?type=chalisa" },
  { name: "Puranas", path: "/admin/library/puranas" },
  { name: "Upanishads", path: "/admin/library/upanishads" },
];

const CUSTOM_SECTIONS_STORAGE_KEY = "admin_custom_library_sections";
const HIDDEN_DEFAULT_SECTIONS_KEY = "admin_hidden_default_library_sections";


const LIBRARY_ICONS: Record<string, NavIconName> = {
  vedas: "vedas",
  mantra: "mantra",
  stotra: "stotra",
  sukti: "sukti",
};

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}

export default function Sidebar({
  collapsed,
  mobileOpen,
  onClose,
  onLogout,
}: SidebarProps) {
  const location = useLocation();
  // Dynamic custom library sections loaded from API with localStorage fallback
  const [customLibraryItems, setCustomLibraryItems] = useState<LibrarySubItem[]>(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_SECTIONS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item: any) => ({
              id: item.id || `custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              slug: String(item.slug || "").trim() || undefined,
              label: String(item.label || "").trim(),
              path: String(item.path || "").trim(),
              isCustom: true,
            }))
            .filter((item: LibrarySubItem) => item.label && item.path);
        }
      }
    } catch (e) {
      console.error("Failed to load custom library sections from localStorage", e);
    }
    return [];
  });

  // Hidden default sections (user preference to hide seeded sections like Sukti)
  const [hiddenDefaultSections, setHiddenDefaultSections] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(HIDDEN_DEFAULT_SECTIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const savedItems = JSON.parse(localStorage.getItem(CUSTOM_SECTIONS_STORAGE_KEY) || "[]");
          return new Set(
            parsed.map((hiddenId: string) => {
              const slug = String(hiddenId).replace(/^section-/, "").toLowerCase();
              const matchingItem = Array.isArray(savedItems)
                ? savedItems.find(
                    (item: any) =>
                      item.id === hiddenId ||
                      item.id === `section-${slug}` ||
                      String(item.path || "").split("/").pop()?.replace("-branches", "") === slug
                  )
                : null;
              return matchingItem?.label || hiddenId;
            })
          );
        }
      }
    } catch (e) {
      console.error("Failed to load hidden default sections", e);
    }
    return new Set();
  });

  // Preset/default sections from API (seeded sections that should be hidden instead of deleted)
  const [presetSections, setPresetSections] = useState<Set<string>>(new Set());

  // Persist hidden default sections
  useEffect(() => {
    try {
      localStorage.setItem(HIDDEN_DEFAULT_SECTIONS_KEY, JSON.stringify([...hiddenDefaultSections]));
    } catch (e) {
      console.error("Failed to save hidden default sections", e);
    }
  }, [hiddenDefaultSections]);

  // Older versions only hid Suktis in the admin sidebar. Complete that
  // removal against the API so the public frontend stops receiving it too.
  useEffect(() => {
    if (!hiddenDefaultSections.has("Suktis")) return;

    let active = true;
    LibrarySectionService.deleteSection("sukti")
      .then(() => {
        if (!active) return;
        setCustomLibraryItems((prev) =>
          prev.filter(
            (item) =>
              item.id !== "section-sukti" &&
              item.label.toLowerCase() !== "suktis" &&
              !item.path.toLowerCase().includes("sukti")
          )
        );
        setHiddenDefaultSections((prev) => {
          const next = new Set(prev);
          next.delete("Suktis");
          next.delete("section-sukti");
          return next;
        });
      })
      .catch((error) => {
        console.warn("Failed to complete the previous Sukti section removal:", error);
      });

    return () => {
      active = false;
    };
  }, [hiddenDefaultSections]);

  // Sync custom sections from backend API on mount - MERGE with localStorage defaults
  useEffect(() => {
    let active = true;
    LibrarySectionService.getSections().then((sections) => {
      if (!active || !Array.isArray(sections)) return;
      
      // Track preset/seeded sections (those with isPreset=true or slug in known presets)
      const presetSlugs = new Set<string>();
      sections.forEach((sec) => {
        if (sec.isPreset || ["mantra", "stotra", "sukti", "puranas"].includes(sec.slug)) {
          presetSlugs.add(sec.slug);
        }
      });
      setPresetSections(presetSlugs);

      const apiCustom = sections
        .filter(
          (sec) => !["mantra", "stotra", "sukti"].includes(sec.slug)
        )
        .map((sec) => ({
          id: sec.id || `section-${sec.slug}`,
          slug: sec.slug,
          label: sec.label || sec.name || sec.slug,
          path: sec.adminPath || `/admin/library/${sec.slug}-branches`,
          isCustom: true,
        }));
      
      // Merge API sections with existing localStorage sections (avoid duplicates)
      // But don't re-add hidden default sections
      setCustomLibraryItems((prev) => {
        const merged = [...prev];
        apiCustom.forEach((apiItem) => {
          const exists = merged.some((m) => m.path === apiItem.path || m.id === apiItem.id);
          const isHiddenDefault = hiddenDefaultSections.has(apiItem.label);
          if (!exists && !isHiddenDefault) {
            merged.push(apiItem);
          }
        });
        return merged;
      });
    });
    return () => {
      active = false;
    };
  }, [hiddenDefaultSections]);

  // Persist custom sections to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_SECTIONS_STORAGE_KEY, JSON.stringify(customLibraryItems));
    } catch (e) {
      console.error("Failed to save custom library sections to localStorage", e);
    }
  }, [customLibraryItems]);

  // The website logo, copied to public/veda-logo.png; an Om mark stands in if it is missing
  const [logoFailed, setLogoFailed] = useState(false);

  // Modal state for adding a new library section
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionPath, setNewSectionPath] = useState("");
  const [pathManuallyEdited, setPathManuallyEdited] = useState(false);
  const [modalError, setModalError] = useState("");
  const [deleteSectionId, setDeleteSectionId] = useState<string | null>(null);

  const handleOpenAddModal = () => {
    setIsAddModalOpen(true);
    setNewSectionName("");
    setNewSectionPath("");
    setPathManuallyEdited(false);
    setModalError("");
  };

  const handleCloseAddModal = () => {
    setIsAddModalOpen(false);
    setNewSectionName("");
    setNewSectionPath("");
    setPathManuallyEdited(false);
    setModalError("");
  };

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setNewSectionName(val);
    setModalError("");
    if (!pathManuallyEdited) {
      const slug = val
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      if (slug) {
        setNewSectionPath(`/admin/library/${slug}-branches`);
      } else {
        setNewSectionPath("");
      }
    }
  };

  const handleApplyPreset = (name: string, path: string) => {
    setNewSectionName(name);
    setNewSectionPath(path);
    setPathManuallyEdited(true);
    setModalError("");
  };

  const handleAddSection = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = newSectionName.trim();
    let path = newSectionPath.trim();

    if (!name) {
      setModalError("Please enter a section name (e.g. Sukti, Stuti, Kavach).");
      return;
    }

    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    if (!path) {
      path = `/admin/library/${slug}-branches`;
    }

    if (!path.startsWith("/")) {
      path = "/" + path;
    }

    const sectionId = `section-${slug}`;

    // Check for duplicates in existing custom items
    const existingCustom = customLibraryItems.find(
      (item) => item.path === path || item.id === sectionId || item.label.toLowerCase() === name.toLowerCase()
    );
    if (existingCustom) {
      setModalError(`Section "${name}" already exists in sidebar.`);
      return;
    }

    // Check against default items
    const existingDefault = DEFAULT_SCRIPTURE_ITEMS.find(
      (item) => item.path === path || item.label.toLowerCase() === name.toLowerCase()
    );
    if (existingDefault) {
      setModalError(`Section "${name}" already exists as a default section.`);
      return;
    }

    // Check against article items
    const existingArticle = ARTICLE_LIBRARY_ITEMS.find(
      (item) => item.path === path || item.label.toLowerCase() === name.toLowerCase()
    );
    if (existingArticle) {
      setModalError(`Section "${name}" already exists as an article section.`);
      return;
    }

    const newItem: LibrarySubItem = {
      id: sectionId,
      slug,
      label: name,
      path: path,
      isCustom: true,
    };

    setCustomLibraryItems((prev) => [...prev, newItem]);
    handleCloseAddModal();

    // Persist to backend database API
    const frontendPath =
      slug === "purana" || slug === "puranas"
        ? "/library/purana"
        : `/library/mantra-stotra/all?type=${slug}`;

    try {
      await LibrarySectionService.createSection({
        id: sectionId,
        slug,
        name,
        enName: name,
        label: name,
        path: frontendPath,
        adminPath: path,
        categorySlug: "mantra-stotra",
      });
    } catch (apiErr) {
      console.warn("Backend API section creation fallback to local storage:", apiErr);
    }
  };

  const handleRemoveCustomItem = async (id: string) => {
    
    const slugFromId = id.replace(/^section-/, "").toLowerCase();
    const itemToDelete = customLibraryItems.find(
      (item) =>
        item.id === id ||
        item.id === `section-${slugFromId}` ||
        item.label.toLowerCase() === slugFromId
    );
    const itemSlug =
      itemToDelete?.slug ||
      (itemToDelete?.id?.startsWith("section-")
        ? itemToDelete.id.slice("section-".length)
        : "") ||
      itemToDelete?.label
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") ||
      slugFromId;

    // Check if it's a default/preset section
    const isDefaultSection = DEFAULT_SCRIPTURE_ITEMS.some(
      (item) =>
        item.label.toLowerCase() === id.toLowerCase() ||
        item.path === id ||
        item.path.split("/").pop()?.replace("-branches", "") === slugFromId
    );
    const isPresetSection =
      itemSlug !== "sukti" &&
      (presetSections.has(itemSlug) ||
        DEFAULT_SCRIPTURE_ITEMS.some((item) => item.label.toLowerCase() === id.toLowerCase()));
    
    if (isDefaultSection || isPresetSection) {
      // Hide default/preset section instead of deleting
      const label = DEFAULT_SCRIPTURE_ITEMS.find(
        (item) =>
          item.label.toLowerCase() === id.toLowerCase() ||
          item.path === id ||
          item.path.split("/").pop()?.replace("-branches", "") === slugFromId
      )?.label || itemToDelete?.label || id;
      setHiddenDefaultSections((prev) => {
        const next = new Set(prev);
        next.delete(id);
        next.delete(`section-${slugFromId}`);
        next.add(label);
        return next;
      });
      if (itemToDelete) {
        setCustomLibraryItems((prev) =>
          prev.filter((item) => item.id !== itemToDelete.id && item.path !== itemToDelete.path)
        );
      }
      return;
    }
    
    // For custom sections, proceed with deletion
    const slug = itemSlug;
    
    // Optimistically remove from UI
    setCustomLibraryItems((prev) =>
      prev.filter(
        (item) =>
          item.id !== id &&
          item.id !== `section-${id.replace(/^section-/, "")}` &&
          item.label.toLowerCase() !== id.replace(/^section-/, "").toLowerCase()
      )
    );

    // Delete from backend using the slug
    try {
      const deleted = await LibrarySectionService.deleteSection(slug);
      if (!deleted) throw new Error(`Failed to remove the ${itemToDelete?.label || "library section"} section.`);
    } catch (apiErr) {
      console.warn("Backend API section deletion fallback:", apiErr);
      if (itemToDelete) {
        setCustomLibraryItems((prev) =>
          prev.some((item) => item.id === itemToDelete.id)
            ? prev
            : [...prev, itemToDelete]
        );
      }
    }
  };

  const isLibraryItemActive = (item: LibrarySubItem) => {
    const contentType = new URLSearchParams(location.search).get("type");
    const isContentRoute =
      location.pathname.startsWith("/admin/library/mantra-stotra-items") ||
      location.pathname.startsWith("/admin/mantra-stotra-items") ||
      location.pathname.startsWith("/admin/library/mantra-stotra-upload") ||
      location.pathname.startsWith("/admin/mantra-stotra-upload");
    if (isContentRoute && item.contentType) {
      return contentType === item.contentType;
    }

    if (isContentRoute && (item.label === "Mantra" || item.label === "Stotra")) {
      return contentType === item.label.toLowerCase();
    }

    const [itemBasePath, itemQuery] = item.path.split("?");

    if (itemQuery) {
      if (
        (location.pathname === itemBasePath ||
          location.pathname.startsWith(itemBasePath + "/")) &&
        location.search.includes(itemQuery)
      ) {
        return true;
      }
      return false;
    }

    if (
      location.pathname === itemBasePath ||
      location.pathname.startsWith(itemBasePath + "/")
    ) {
      return true;
    }
    if (item.aliases) {
      return item.aliases.some(
        (alias) =>
          location.pathname === alias ||
          location.pathname.startsWith(alias + "/")
      );
    }
    return false;
  };

  const handleLinkClick = () => {
    if (mobileOpen) {
      onClose();
    }
  };

  // Bring the open page into view when it is further down the list
  useEffect(() => {
    document
      .querySelectorAll(".sb-nav [aria-current='page']")
      .forEach((link) => link.scrollIntoView({ block: "nearest" }));
  }, [location.pathname, location.search, mobileOpen]);

  // Phone drawer: Escape closes it
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onClose]);

  const addedSections = customLibraryItems.filter(
    (item) =>
      !hiddenDefaultSections.has(item.label) &&
      !DEFAULT_SCRIPTURE_ITEMS.some(
        (defaultItem) =>
          defaultItem.label.toLowerCase() === item.label.toLowerCase() || defaultItem.path === item.path
      )
  );
  // "Stuti" lives at the Stotra address plus ?type=stuti: only the more exact one is highlighted.
  const exactSectionOpen = addedSections.some((item) => item.path.includes("?") && isLibraryItemActive(item));

  const renderPage = (label: string, icon: NavIconName, to: string, active: boolean, narrow: boolean) => (
    <Link
      to={to}
      onClick={handleLinkClick}
      className={`sb-link${active ? " is-active" : ""}`}
      aria-current={active ? "page" : undefined}
      aria-label={narrow ? label : undefined}
      title={narrow ? label : undefined}
    >
      <NavIcon name={icon} size={narrow ? 26 : 23} />
      {!narrow && <span>{label}</span>}
    </Link>
  );

  const renderGroup = (group: NavGroup, narrow: boolean) => (
    <div className="sb-group" key={group.title ?? "top"}>
      {group.title && !narrow && <h2 className="sb-title">{group.title}</h2>}
      <ul>
        {group.items.map((item) => (
          <li key={item.to}>
            {renderPage(
              item.label,
              item.icon,
              item.to,
              item.match.some((base) => isUnder(location.pathname, base)),
              narrow
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  const renderLibrary = (narrow: boolean) => (
    <div className="sb-group">
      {!narrow && <h2 className="sb-title">Library</h2>}
      <ul>
        {DEFAULT_SCRIPTURE_ITEMS.map((item) => {
          const active =
            (isLibraryItemActive(item) && !exactSectionOpen) ||
            (item.label === "Vedas" &&
              ["/admin/library/mantras", "/admin/mantras"].some((base) => isUnder(location.pathname, base)));
          return (
            <li key={item.path}>
              {renderPage(item.label, LIBRARY_ICONS[item.label.toLowerCase()] ?? "granth", item.path, active, narrow)}
            </li>
          );
        })}
        {addedSections.map((item) => (
          <li key={item.id || item.label} className={narrow ? undefined : "sb-has-action"}>
            {renderPage(
              item.label,
              LIBRARY_ICONS[item.label.toLowerCase()] ?? "granth",
              item.path,
              isLibraryItemActive(item),
              narrow
            )}
            {!narrow && (
              <button
                type="button"
                className="sb-action"
                onClick={() => setDeleteSectionId(item.id || item.label.toLowerCase())}
                aria-label={`Remove ${item.label}`}
                title={`Remove ${item.label}`}
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </li>
        ))}
        {ARTICLE_LIBRARY_ITEMS.map((item) => (
          <li key={item.path}>{renderPage("Blog", "blog", item.path, isLibraryItemActive(item), narrow)}</li>
        ))}
        {!narrow &&
          [...hiddenDefaultSections].map((label) => (
            <li key={`hidden-${label}`} className="sb-hidden">
              {label} (hidden)
              <button
                type="button"
                className="sb-action is-restore"
                onClick={() =>
                  setHiddenDefaultSections((prev) => {
                    const next = new Set(prev);
                    next.delete(label);
                    return next;
                  })
                }
                aria-label={`Show ${label} again`}
                title={`Show ${label} again`}
              >
                <RotateCcw size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        {!narrow && (
          <li>
            <button type="button" className="sb-link is-quiet" onClick={handleOpenAddModal}>
              <Plus size={20} aria-hidden="true" />
              <span>Add section</span>
            </button>
          </li>
        )}
      </ul>
    </div>
  );

  const renderSidebar = (narrow: boolean) => (
    <div className={`sb${narrow ? " is-narrow" : ""}`}>
      <div className="sb-head">
        <Link to="/admin/dashboard" className="sb-brand" onClick={handleLinkClick} aria-label="Veda Structure admin">
          {logoFailed ? (
            <span className="sb-mark">
              <NavIcon name="mantra" size={25} />
            </span>
          ) : (
            <img src="/veda-logo.png" alt="" onError={() => setLogoFailed(true)} />
          )}
          {!narrow && (
            <span>
              <strong>Veda Structure</strong>
              <small>Admin panel</small>
            </span>
          )}
        </Link>
        <button type="button" onClick={onClose} className="sb-close" aria-label="Close menu">
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <nav className="sb-nav" aria-label="Admin pages">
        {NAV_GROUPS.map((group) => renderGroup(group, narrow))}
        {renderLibrary(narrow)}
        {renderGroup(WEBSITE_GROUP, narrow)}
      </nav>

      <div className="sb-foot">
        <button
          type="button"
          onClick={onLogout}
          className="sb-link"
          aria-label={narrow ? "Log out" : undefined}
          title={narrow ? "Log out" : undefined}
        >
          <LogOut size={20} aria-hidden="true" />
          {!narrow && <span>Log out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:block fixed left-0 top-0 z-30 transition-[width] duration-300 ${
          collapsed ? "w-20" : "w-64"
        }`}
      >
        {renderSidebar(collapsed)}
      </aside>

      {/* Phone drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 animate-fade-in" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="absolute inset-0 bg-charcoal-900/50" onClick={onClose} />
          <aside className="absolute left-0 top-0 w-72 max-w-[85vw] animate-slide-in">{renderSidebar(false)}</aside>
        </div>
      )}

      {/* Add Library Section Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/50 backdrop-blur-sm animate-fade-in"
          onClick={handleCloseAddModal}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl border border-cream-200 w-full max-w-md overflow-hidden animate-slide-in"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-section-modal-title"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-cream-200 bg-cream-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-saffron-100 flex items-center justify-center text-saffron-700">
                  <BookOpen className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="add-section-modal-title" className="text-base font-bold text-charcoal-900">
                    Add Library Section
                  </h3>
                  <p className="text-xs text-charcoal-500">
                    Add a new scripture or content section to the sidebar
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCloseAddModal}
                className="text-charcoal-400 hover:text-charcoal-600 p-1 rounded-lg hover:bg-cream-200/50 transition cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddSection} className="p-6 space-y-4">
              {/* Quick suggestions / Presets */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-600 mb-1.5 uppercase tracking-wider">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {PRESET_LIBRARY_SUGGESTIONS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => handleApplyPreset(preset.name, preset.path)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition cursor-pointer ${
                        newSectionName === preset.name
                          ? "bg-saffron-500 text-white border-saffron-500 font-medium"
                          : "border-cream-300 text-charcoal-600 bg-cream-50 hover:border-saffron-400 hover:text-saffron-700"
                      }`}
                    >
                      + {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Name */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Section Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newSectionName}
                  onChange={handleNameChange}
                  placeholder="e.g. Sukti, Stuti, Kavach, Upanishads"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-cream-300 bg-white text-charcoal-900 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500 focus:border-transparent transition"
                  autoFocus
                />
              </div>

              {/* Path / Slug */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-700 mb-1">
                  Path / Route Slug
                </label>
                <input
                  type="text"
                  value={newSectionPath}
                  onChange={(e) => {
                    setNewSectionPath(e.target.value);
                    setPathManuallyEdited(true);
                  }}
                  placeholder="e.g. /admin/library/sukti-branches"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-cream-300 bg-white text-charcoal-900 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-saffron-500 focus:border-transparent transition"
                />
                <p className="mt-1 text-[11px] text-charcoal-400">
                  Target route link (defaults to <code className="text-charcoal-600 font-mono">/admin/library/{"<slug>"}-branches</code>)
                </p>
              </div>

              {/* Error Message */}
              {modalError && (
                <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-600 text-xs">
                  {modalError}
                </div>
              )}

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-cream-200">
                <button
                  type="button"
                  onClick={handleCloseAddModal}
                  className="px-4 py-2 text-sm font-medium text-charcoal-600 hover:text-charcoal-800 hover:bg-cream-100 rounded-lg transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-saffron-600 hover:bg-saffron-700 active:bg-saffron-800 rounded-lg shadow-sm transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add to Sidebar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteSectionId)}
        onClose={() => setDeleteSectionId(null)}
        onConfirm={async () => {
          if (deleteSectionId) {
            await handleRemoveCustomItem(deleteSectionId);
          }
          setDeleteSectionId(null);
        }}
        title="Delete Sidebar Section?"
        message="Are you sure you want to delete this item?"
        confirmText="Delete"
        cancelText="Cancel"
        confirmVariant="danger"
      />
    </>
  );
}