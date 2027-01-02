import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarRail,
} from "@/components/ui/sidebar";
import { filterNav, navGroups } from "@/config/nav";
import NavNode from "./NavNode";
import { useAuth } from "@/auth/authContext";

export default function AppSidebar() {
  const { user } = useAuth();
  const groups = user
    ? navGroups
        .map((g) => ({ ...g, items: filterNav(g.items, user.role) }))
        .filter((g) => g.items.length > 0)
    : [];
  return (
    <Sidebar collapsible="icon" className="print:hidden">
      <SidebarHeader>
        <div className="flex h-10 items-center gap-2">
          <div className="grid size-8 shrink-0 place-items-center rounded-md bg-primary font-bold text-primary-foreground">
            L
          </div>
          <span className="truncate font-semibold group-data-[collapsible=icon]:hidden">
            Light Edu
          </span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <NavNode key={item.title} item={item} />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
