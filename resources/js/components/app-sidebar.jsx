import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';

import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

import { Link } from '@inertiajs/react';
import AppLogo from './app-logo';

const mainNavGroups = [
    {
        title: 'Overview',
        items: [
            {
                title: 'Dashboard',
                url: '/dashboard',
                icon: 'bx-grid-alt',
            },
        ],
    },
    {
        title: 'Property Management',
        items: [
            {
                title: 'Properties',
                url: '/properties',
                icon: 'bx-buildings',
            },
            {
                title: 'Units',
                url: '/units',
                icon: 'bx-door-open',
            },
            {
                title: 'Owners',
                url: '/owners',
                icon: 'bx-user',
            },
        ],
    },
    {
        title: 'Tenants & Leasing',
        items: [
            {
                title: 'Tenants',
                url: '/tenants',
                icon: 'bx-group',
            },
            {
                title: 'Tenancies',
                url: '/tenancies',
                icon: 'bx-file',
            },
        ],
    },
    {
        title: 'Finance',
        items: [
            {
                title: 'Invoices',
                url: '/invoices',
                icon: 'bx-receipt',
            },
            {
                title: 'Payments',
                url: '/payments',
                icon: 'bx-wallet',
            },
            {
                title: 'Expenses',
                url: '/expenses',
                icon: 'bx-money',
            },
            {
                title: 'Expense Categories',
                url: '/expense-categories',
                icon: 'bx-category',
            },
        ],
    },
    // Utilities Management
    {
        title: 'Utilities',
        items: [
            {
                title: 'Meters',
                url: '/meters',
                icon: 'bx-tachometer',
            },
            {
                title: 'Utility Rates',
                url: '/utility-rates',
                icon: 'bx bx-money',
            },
            {
                title: 'Meter Readings',
                url: '/meter-readings',
                icon: 'bx-clipboard',
            },
        ],
    },
    {
        title: 'Insights',
        items: [
            {
                title: 'Reports',
                url: '/reports',
                icon: 'bx-bar-chart-alt-2',
            },
        ],
    },
];

const footerNavItems = [];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader className="border-b border-sidebar-border px-3 py-3">
                <div className="flex items-center justify-between gap-2">
                    <SidebarMenu className="min-w-0 flex-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton size="lg" asChild>
                                <Link href="/dashboard" prefetch>
                                    <AppLogo />
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>

                    {/* Mobile sidebar close button */}
                    <button
                        type="button"
                        onClick={() =>
                            window.dispatchEvent(new Event('mobile-navigation'))
                        }
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white md:hidden"
                        aria-label="Close navigation menu"
                    >
                        <i className="bx bx-x text-2xl" />
                    </button>
                </div>
            </SidebarHeader>

            <SidebarContent className="sidebar-navigation-scrollbar">
                <NavMain groups={mainNavGroups} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter
                    items={footerNavItems}
                    className="mt-auto"
                />

                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}