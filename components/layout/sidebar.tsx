'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FaAngleDoubleLeft, FaAngleDoubleRight } from 'react-icons/fa';
import CountBubble from '@/components/notifications/count-bubble';
import { navBadges } from '@/components/notifications/nav-badges';
import { useNotificationSummary, useUnreadMessages } from '@/hooks';
import { useAuth, useSidebar } from '@/providers';
import { navForRole } from './nav-items';

function SidebarContent({
  onNavigate,
  onToggleCollapse,
  collapsed = false,
}: {
  onNavigate?: () => void;
  onToggleCollapse?: () => void;
  collapsed?: boolean;
}) {
  const pathname = usePathname();
  const { effectiveRole: role, isAuthenticated } = useAuth();
  const navigation = navForRole(role);
  const unreadMessages = useUnreadMessages(isAuthenticated);
  const { summary } = useNotificationSummary(isAuthenticated);
  const badges = navBadges(
    summary?.byModule ?? {},
    role,
    navigation.map((item) => item.key),
  );

  return (
    <>
      <div className="flex h-32 shrink-0 items-center justify-center border-b border-slate-200">
        <Link href="/" onClick={onNavigate} aria-label="Go to home" title="Home">
          <Image
            src="/logo.png"
            alt="Suubi Medical Centre"
            width={192}
            height={128}
            priority
            className={collapsed ? 'h-auto w-12 object-contain' : 'h-20 w-auto max-w-[13rem] object-contain'}
          />
        </Link>
      </div>
      <nav aria-label="Primary" className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
        {navigation.map((item) => {
          const active = pathname.startsWith(item.href);
          const unread = item.key === 'messages' ? unreadMessages : (badges[item.key] ?? 0);
          const unreadLabel = item.key === 'messages' ? 'unread messages' : 'unread notifications';

          return (
            <Link
              key={item.key}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              title={collapsed ? (unread > 0 ? `${item.label} (${unread} ${unreadLabel})` : item.label) : undefined}
              className={`relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                collapsed ? 'justify-center' : ''
              } ${active ? 'bg-green-100 text-green-800' : 'text-slate-900 hover:bg-amber-50 hover:text-amber-800'}`}
            >
              <span className={active ? 'text-green-700' : 'text-slate-900'}>{item.icon}</span>
              {!collapsed && <span className="truncate">{item.label}</span>}
              {unread > 0 &&
                (collapsed ? (
                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-surface-raised">
                    <span className="sr-only">
                      {unread} {unreadLabel}
                    </span>
                  </span>
                ) : (
                  <span className="ml-auto">
                    <CountBubble count={unread} label={unreadLabel} />
                  </span>
                ))}
            </Link>
          );
        })}
      </nav>
      {!onNavigate && (
        <div className="shrink-0 border-t border-slate-200 p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`flex h-10 w-full items-center rounded-lg text-slate-600 hover:bg-amber-50 hover:text-amber-800 ${
              collapsed ? 'justify-center' : 'justify-end px-3'
            }`}
          >
            {collapsed ? (
              <FaAngleDoubleRight aria-hidden className="h-4 w-4" />
            ) : (
              <FaAngleDoubleLeft aria-hidden className="h-4 w-4" />
            )}
          </button>
        </div>
      )}
    </>
  );
}

export default function Sidebar() {
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebar();

  return (
    <>
      <aside
        className={`hidden h-full shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={() => setCollapsed(!collapsed)} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <aside className="relative flex h-full w-64 flex-col border-r border-slate-200 bg-white">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
