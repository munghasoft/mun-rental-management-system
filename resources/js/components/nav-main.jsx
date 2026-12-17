import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';

import { Link, usePage } from '@inertiajs/react';

export function NavMain({ groups = [] }) {
    
    const page = usePage();

    return (
        <>
            {groups.map((group) => (
                <SidebarGroup key={group.title} className="px-2 py-0">
                    <SidebarGroupLabel>
                        {group.title}
                    </SidebarGroupLabel>

                    <SidebarMenu>
                        {group.items.map((item) => {
                            const isActive =
                                page.url === item.url ||
                                (item.url !== '/dashboard' &&
                                    page.url.startsWith(`${item.url}/`));

                            return (
                                <SidebarMenuItem key={item.title}>
                                    <SidebarMenuButton 
                                        asChild 
                                        isActive={isActive}
                                        tooltip={item.title}
                                        className="relative z-10 min-w-0 cursor-pointer"
                                    >
                                        <Link href={item.url} prefetch>
                                            {item.icon && (
                                                <i
                                                    className={`bx ${item.icon} text-xl`}
                                                />
                                            )}

                                            <span>{item.title}</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            );
                        })}
                    </SidebarMenu>
                </SidebarGroup>
            ))}
        </>
    );
}