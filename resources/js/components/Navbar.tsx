import { HardDrive, LogOut, Settings, User } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { DropdownMenu } from "radix-ui";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

const appName: string = import.meta.env.VITE_APP_NAME ?? "File Manager App";

export default function Navbar() {
    const { user, logout } = useAuth();

    return (
        <header className="sticky top-0 z-40 border-b bg-card/90 shadow-sm backdrop-blur">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
                        <HardDrive className="size-5" />
                    </span>
                    <span className="truncate text-base font-semibold sm:text-lg">
                        {appName}
                    </span>
                </div>

                <DropdownMenu.Root>
                    <DropdownMenu.Trigger asChild>
                        <Avatar className="h-10 w-10 cursor-pointer">
                            <AvatarImage
                                src={
                                    user?.image ??
                                    "https://cdn.pixabay.com/photo/2016/08/08/09/17/avatar-1577909_1280.png"
                                }
                                alt="User Avatar"
                            />
                            <AvatarFallback>
                                {user?.name.charAt(0).toUpperCase()}
                                {user?.name.charAt(1).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                    </DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content
                            className={cn(
                                "z-50 min-w-48 overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md",
                            )}
                            sideOffset={5}
                        >
                            <DropdownMenu.Label className="px-2 py-1.5 flex flex-col gap-1">
                                <span className="text-sm font-semibold">
                                    {user?.name}
                                </span>
                                <span className="text-sm font-normal text-muted-foreground">
                                    {user?.phone}
                                </span>
                            </DropdownMenu.Label>
                            <DropdownMenu.Separator className="my-1 h-px bg-border" />
                            <DropdownMenu.Item className="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground">
                                <User className="size-4" /> My Profile
                            </DropdownMenu.Item>
                            <DropdownMenu.Item className="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground">
                                <Settings className="size-4" /> Settings
                            </DropdownMenu.Item>
                            <DropdownMenu.Separator className="my-1 h-px bg-border" />
                            <DropdownMenu.Item
                                className="flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm text-destructive outline-none focus:bg-destructive/10 focus:text-destructive"
                                onSelect={logout}
                            >
                                <LogOut className="size-4" /> Log out
                            </DropdownMenu.Item>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </div>
        </header>
    );
}
