import { useState } from "react";
import { Link, useLocation } from "react-router";
import { ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { findTrail, type NavItem } from "@/config/nav";
import { cn } from "@/lib/utils";

export default function NavNode({
  item,
  depth = 0,
}: {
  item: NavItem;
  depth?: number;
}) {
  const { pathname } = useLocation();
  const { state, isMobile, setOpen, setOpenMobile } = useSidebar();
  const active = findTrail(pathname, [item]).length > 0;
  const [expanded, setExpanded] = useState(active);
  const collapsed = state === "collapsed" && !isMobile;

  // Tự mở nhánh chứa trang hiện tại mỗi khi đổi trang
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    if (active) setExpanded(true);
  }

  const Item = depth === 0 ? SidebarMenuItem : SidebarMenuSubItem;
  const Icon = item.icon;
  const label = (
    <>
      {Icon && <Icon />}
      <span>{item.title}</span>
    </>
  );

  if (!item.children) {
    const link = (
      <Link
        to={item.url!}
        onClick={() => setOpenMobile(false)}
        className="flex gap-2 items-center"
      >
        {label}
      </Link>
    );
    return (
      <Item>
        {depth === 0 ? (
          <SidebarMenuButton asChild isActive={active} tooltip={item.title}>
            {link}
          </SidebarMenuButton>
        ) : (
          <SidebarMenuSubButton asChild isActive={active}>
            {link}
          </SidebarMenuSubButton>
        )}
      </Item>
    );
  }

  const content = (
    <>
      {label}
      <ChevronRight
        className={cn("ml-auto transition-transform", expanded && "rotate-90")}
      />
    </>
  );

  return (
    <Collapsible
      asChild
      open={expanded}
      onOpenChange={(open) => {
        // Sidebar đang thu gọn: mở sidebar trước để thấy menu con
        if (collapsed) {
          setOpen(true);
          setExpanded(true);
        } else setExpanded(open);
      }}
    >
      <Item>
        <CollapsibleTrigger asChild className="w-full">
          {depth === 0 ? (
            <SidebarMenuButton
              isActive={collapsed && active}
              tooltip={item.title}
            >
              {content}
            </SidebarMenuButton>
          ) : (
            <SidebarMenuSubButton asChild>
              <button type="button" className="w-full">
                {content}
              </button>
            </SidebarMenuSubButton>
          )}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarMenuSub className="mr-0 pr-0">
            {item.children.map((child) => (
              <NavNode key={child.title} item={child} depth={depth + 1} />
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </Item>
    </Collapsible>
  );
}
