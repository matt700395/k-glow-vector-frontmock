import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, ArrowRight, Clock } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import homeData from "../data/routes/home.json";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function HomePage() {
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();
    const [query, setQuery] = useState("");

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim().length >= 2) {
            navigate(`/search?q=${encodeURIComponent(query.trim())}`);
        }
    };

    const handleChipClick = (chip: string) => {
        navigate(`/search?q=${encodeURIComponent(chip)}`);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background relative overflow-hidden">
            {/* Background visual element */}
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary via-background to-background" />

            <Header showSearch={false} />

            <main className="flex-1 container max-w-3xl mx-auto px-4 sm:px-6 flex flex-col items-center justify-center py-16 sm:py-24 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="w-full flex flex-col items-center text-center space-y-10"
                >
                    {/* Logo & Subtitle */}
                    <div className="space-y-4">
                        <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
                            <span className="gradient-text">K-Glow</span> AI Search
                        </h1>
                        <p className="text-lg text-muted-foreground max-w-md mx-auto">
                            {homeData.page.subtitle}
                        </p>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className="w-full max-w-2xl relative group">
                        <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-muted-foreground group-focus-within:text-primary transition-colors">
                            <Search className="h-6 w-6" />
                        </div>
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="검색어를 입력하세요..."
                            className="w-full h-16 rounded-full border border-border bg-card/50 glass pl-14 pr-16 text-lg outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm group-focus-within:shadow-md"
                        />
                        <button
                            type="submit"
                            className="absolute inset-y-2 right-2 flex items-center justify-center aspect-square bg-primary text-primary-foreground rounded-full hover:bg-primary/90 transition-colors"
                        >
                            <ArrowRight className="h-5 w-5" />
                        </button>
                    </form>

                    {/* Example Chips */}
                    <div className="flex flex-wrap justify-center gap-2 max-w-xl">
                        {homeData.view.exampleChips.map((chip, idx) => (
                            <motion.button
                                key={idx}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.97 }}
                                onClick={() => handleChipClick(chip)}
                                className="px-4 py-2 rounded-full border border-border bg-background/50 hover:bg-accent hover:text-accent-foreground text-sm text-muted-foreground transition-colors shadow-sm"
                            >
                                {chip}
                            </motion.button>
                        ))}
                    </div>

                    {/* Example Sentences */}
                    <div className="w-full max-w-2xl pt-8 flex flex-col items-start text-left space-y-4">
                        <h3 className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <span>💬</span> 이렇게도 검색해 보세요
                        </h3>
                        <div className="w-full flex flex-col gap-3">
                            {homeData.view.exampleSentences.map((sentence, idx) => (
                                <motion.button
                                    key={idx}
                                    whileHover={{ x: 4 }}
                                    onClick={() => handleChipClick(sentence)}
                                    className="w-full group flex items-center justify-between p-4 rounded-xl border border-border bg-card/40 hover:bg-card hover:border-primary/50 transition-all text-sm sm:text-base text-foreground"
                                >
                                    <span className="truncate pr-4">"{sentence}"</span>
                                    <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:text-primary transition-all flex-shrink-0" />
                                </motion.button>
                            ))}
                        </div>
                    </div>

                    {/* Recent Searches (Logged In Only) */}
                    {isLoggedIn && homeData.view.recentSearches.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.3 }}
                            className="w-full max-w-2xl pt-6 flex flex-col items-start text-left space-y-4"
                        >
                            <h3 className="text-sm font-medium text-muted-foreground">최근 검색</h3>
                            <div className="w-full flex flex-col gap-2">
                                {homeData.view.recentSearches.map((log, idx) => (
                                    <div key={idx} className="flex items-center justify-between w-full py-2 px-1 border-b border-border/50 last:border-0 hover:bg-muted/50 transition-colors rounded-sm group">
                                        <span className="text-sm text-foreground flex items-center gap-2 truncate">
                                            <Clock className="w-4 h-4 text-muted-foreground" />
                                            "{log.query}"
                                        </span>
                                        <button
                                            onClick={() => handleChipClick(log.query)}
                                            className="text-xs text-primary hover:underline px-2 py-1"
                                        >
                                            다시 보기
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* Login Banner (Logged Out Only) */}
                    {!isLoggedIn && (
                        <div className="pt-8 w-full max-w-2xl">
                            <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 text-center flex flex-col items-center justify-center gap-3">
                                <p className="text-sm text-foreground">
                                    더 정확한 맞춤 추천을 원하시나요?
                                </p>
                                <button
                                    onClick={() => navigate("/auth?next=/")}
                                    className="text-sm font-medium text-primary hover:underline"
                                >
                                    로그인하고 내 피부 조건 설정하기 →
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Trend Tags */}
                    <div className="pt-12 text-sm text-muted-foreground/50 hidden sm:block">
                        인기: {homeData.view.trendTags.join("  ")}
                    </div>

                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
