"use client"

import * as React from "react"
import { useSession } from "next-auth/react"

import { NavMain } from "@/components/admin/layout/nav-main"
import { NavUser } from "@/components/admin/layout/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { LayoutDashboardIcon, ListIcon, UsersIcon, CommandIcon, Share2Icon, CreditCardIcon, SettingsIcon, HomeIcon } from "lucide-react"
import Link from "next/link"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: (
        <LayoutDashboardIcon
        />
      ),
    },
   
    {
      title: "Partners",
      url: "/admin/partner",
      icon: (
        <Share2Icon
        />
      ),
    },
    {
      title: "Clients",
      url: "/admin/clients",
      icon: (
        <UsersIcon
        />
      ),
    },
    {
      title: "Enquiries",
      url: "/admin/enquiry",
      icon: (
        <ListIcon
        />
      ),
    },
    {
      title: "Invite Codes",
      url: "/admin/invite-codes",
      icon: (
        <CommandIcon
        />
      ),
    },
    {
      title: "Withdrawals",
      url: "/admin/withdrawals",
      icon: (
        <CreditCardIcon
        />
      ),
    },
    {
      title: "Reward Setting",
      url: "/admin/settings",
      icon: (
        <SettingsIcon
        />
      ),
    },
     {
      title: "Website Management",
      url: "/admin/homepage",
      icon: (
        <HomeIcon
        />
      ),
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession();

  const userName = session?.user?.name || (session?.user?.email ? session.user.email.split('@')[0] : "Admin");
  const userEmail = session?.user?.email || "";
  const userAvatar = session?.user?.image || "";

  const activeUser = {
    name: userName,
    email: userEmail,
    avatar: userAvatar,
  };

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <Link href="/">
                <CommandIcon className="size-5!" />
                <span className="text-base font-semibold">SpendSmart</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={activeUser} />
      </SidebarFooter>
    </Sidebar>
  )
}
