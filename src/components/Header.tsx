import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Moon, Sun, Heart, User, LogOut, Search } from "lucide-react";
import { Button } from "./ui/button";

interface HeaderProps {
    showSearch?: boolean;
}

export default function Header({ showSearch = false }: HeaderProps) {
    const { isLoggedIn, logout } = useAuth();
    const navigate = useNavigate();
    const [query, setQuery] = useState("");

    const toggleDarkMode = () => {
        document.documentElement.classList.toggle("dark");
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim().length >= 2) {
            navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };

    const checkAuthAndNavigate = (path: string, intent?: string) => {
        if (isLoggedIn) {
            navigate(path);
        } else {
            const intentStr = intent ? `&intent=${intent}` : "";
            navigate(`/auth?next=${encodeURIComponent(path)}${intentStr}`);
        }
    };

    return (
        <header className="sticky top-0 z-40 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="container flex h-14 w-full max-w-4xl mx-auto items-center justify-between px-4 sm:px-6">
                <Link to="/" className="flex items-center gap-2">
                    <span className="font-bold text-xl gradient-text">K-Glow</span>
                </Link>

                {showSearch && (
                    <div className="flex-1 max-w-md px-4 hidden sm:block">
                        <form onSubmit={handleSearch} className="relative w-full">
                            <Search className="absolute left-2.5 top-2 h-4 w-4 text-muted-foreground" />
                            <input
                                type="search"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="검색어를 입력하세요..."
                                className="w-full rounded-full border border-border bg-background pl-9 pr-4 py-1.5 text-sm outline-none focus:ring-1 focus:ring-ring"
                            />
                        </form>
                    </div>
                )}

                <div className="flex items-center space-x-1 sm:space-x-2 text-muted-foreground">
                    <Button variant="ghost" size="icon" onClick={() => checkAuthAndNavigate("/saved", "save")} aria-label="Saved">
                        <Heart className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => checkAuthAndNavigate("/account")} aria-label="Account">
                        <User className="h-5 w-5" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={toggleDarkMode} aria-label="Toggle Dark Mode">
                        <Moon className="h-5 w-5 hidden dark:block" />
                        <Sun className="h-5 w-5 dark:hidden" />
                    </Button>
                    {isLoggedIn && (
                        <Button variant="ghost" size="icon" onClick={() => logout()} aria-label="Logout">
                            <LogOut className="h-5 w-5 text-destructive" />
                        </Button>
                    )}
                </div>
            </div>
        </header>
    );
}
