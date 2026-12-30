import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { Button } from 'invin-uix/ui/button';
import { Badge } from 'invin-uix/ui/badge';
import { Tooltip } from 'invin-uix/ui/tooltip';
import { Sidebar } from 'invin-uix/ui/sidebar';
import { Topbar } from 'invin-uix/ui/topbar';
import { Menu } from 'invin-uix/ui/menu';
import {
  Sun, Moon, House, BookOpen, Package, Sparkle,
} from 'invin-uix/ui/icons';
import { useTheme } from '../useTheme.jsx';
import { AppSwitcher } from '../components/AppSwitcher.jsx';
import { useLibConfig } from '../LibConfigContext.jsx';
import { hasUnseenWhatsNew, subscribeWhatsNewSeen } from '../lib/whatsNewSeen.js';

// Import logos
import logoFull from '../assets/main-logo-invinsense-for-darkMode.svg';
import logoSmall from '../assets/small-logo-soar.svg';

const icon = (Icon) => <Icon weight="bold" style={{ width: 16, height: 16 }} />;

// ─── Sidebar nav ─────────────────────────────────────────────────────────────
// Components (/components) is its own full layout — we open it as a normal link
// so the browser navigates and swaps to DemoLayout. Mark it with ArrowSquareOut
// to signal "leaves this shell".

const sidebarItems = [
  {
    key: 'nav',
    type: 'group',
    label: 'Navigation',
    children: [
      { key: '/',          label: 'Home',        icon: icon(House) },
      { key: '/ui-guide',  label: 'UI Guide',    icon: icon(BookOpen) },
      { key: '/components', label: 'Components', icon: icon(Package) },
    ],
  },
];

// ─── Page title map ───────────────────────────────────────────────────────────
const PAGE_TITLE = {
  '/':          'Home',
  '/ui-guide':  'UI Guide',
};

export default function AppLayout() {
  const { dark, toggleDark } = useTheme();
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const libConfig = useLibConfig();
  const [hasUnseen, setHasUnseen] = useState(() => hasUnseenWhatsNew(libConfig.version));

  useEffect(() => {
    return subscribeWhatsNewSeen(() => setHasUnseen(hasUnseenWhatsNew(libConfig.version)));
  }, [libConfig.version]);

  const activeKey = location.pathname === '/' ? '/' : location.pathname;
  const pageTitle = PAGE_TITLE[activeKey] ?? 'invin-uix';

  return (
    <div className="min-h-screen bg-background text-foreground">

      {/* ── Sidebar ──────────────────────────────────────────────────────── */}
      <Sidebar
        logo={<img src={logoFull} alt="Invinsense" style={{ height: 26 }} />}
        logoCollapsed={<img src={logoSmall} alt="Invinsense" style={{ height: 28, width: 22 }} />}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        footer={
          !collapsed ? (
            <p className="text-caption text-[var(--muted-foreground-faint)] px-2">
              {libConfig.name} <Badge variant="outline" size="sm">v{libConfig.version}</Badge>
            </p>
          ) : null
        }
      >
        <Menu
          mode="sidebar"
          collapsed={collapsed}
          collapsedTooltip
          selectedKeys={[activeKey]}
          defaultOpenKeys={collapsed ? [] : ['nav']}
          onClick={({ key }) => navigate(key)}
          items={sidebarItems}
        />
      </Sidebar>

      {/* ── Main ─────────────────────────────────────────────────────────── */}
      <main
        className="transition-[margin-left] duration-200 ease-out"
        style={{ marginLeft: collapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)' }}
      >
        <Topbar
          left={
            <div className="flex items-center gap-2">
              <h1 className="text-page-title font-semibold text-[var(--foreground)] tracking-[-0.01em]">
                {pageTitle}
              </h1>
            </div>
          }
          right={
            <div className="flex items-center gap-1">
              <Tooltip title="What's New & Changelog">
                <Button asChild variant="ghost" size="sm" className="relative">
                  <Link to="/components?demo=whats-new" aria-label="What's New">
                    <Sparkle weight="bold" style={{ width: 14, height: 14 }} />
                    <span className="hidden md:inline">What&apos;s New</span>
                    {hasUnseen && (
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[var(--accent)]"
                      />
                    )}
                  </Link>
                </Button>
              </Tooltip>
              <AppSwitcher />
              <Tooltip title={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
                <Button variant="ghost" size="icon-sm" onClick={() => toggleDark(!dark)} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
                  {dark
                    ? <Sun  weight="bold" style={{ width: 16, height: 16 }} />
                    : <Moon weight="bold" style={{ width: 16, height: 16 }} />}
                </Button>
              </Tooltip>
            </div>
          }
        />

        <div className="px-6 py-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
