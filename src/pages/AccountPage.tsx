import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Button } from "../components/ui/button";
import Header from "../components/Header";
import Footer from "../components/Footer";
import accountJson from "../data/routes/account.json";

interface UserPreferences {
    skin_type: string;
    tone: string;
    concerns: string[];
    fragrance_free: boolean;
    exclude_ingredients: string[];
    budget_band: string;
}

const toggleArray = (arr: string[], val: string) =>
    arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val];

export default function AccountPage() {
    const navigate = useNavigate();

    const [tab, setTab] = useState<"prefs" | "logs">("prefs");
    const [prefs, setPrefs] = useState<UserPreferences | null>(null);
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        setTimeout(() => {
            setPrefs(accountJson.view.preferences as UserPreferences);
            setLogs(accountJson.view.searchLogs);
            setLoading(false);
        }, 600);
    }, []);

    const handleSave = () => {
        toast.success("조건이 저장되었습니다");
    };

    const handleReset = () => {
        setPrefs({
            skin_type: "",
            tone: "",
            concerns: [],
            fragrance_free: false,
            exclude_ingredients: [],
            budget_band: "",
        });
    };

    const handleRerun = (query: string) => {
        navigate(`/search?q=${encodeURIComponent(query)}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={true} />
                <main className="flex-1 container max-w-2xl mx-auto px-4 py-6">
                    <div className="h-10 w-32 bg-muted rounded animate-pulse mb-6"></div>
                    <div className="h-48 w-full bg-muted rounded-xl animate-pulse"></div>
                </main>
                <Footer />
            </div>
        );
    }

    const { options } = accountJson;

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header showSearch={true} />

            <main className="flex-1 container max-w-2xl mx-auto px-4 sm:px-6 py-6 space-y-6">
                <h1 className="text-2xl font-bold text-foreground">계정</h1>

                {/* Tabs */}
                <div className="bg-muted p-1 rounded-xl w-fit flex items-center">
                    <button
                        onClick={() => setTab("prefs")}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === "prefs"
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        내 조건
                    </button>
                    <button
                        onClick={() => setTab("logs")}
                        className={`px-4 py-1.5 text-sm font-medium rounded-lg transition-all ${tab === "logs"
                                ? "bg-card text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                            }`}
                    >
                        검색 로그
                    </button>
                </div>

                {tab === "prefs" && prefs && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-card border border-border rounded-xl p-6 space-y-8 shadow-sm"
                    >
                        {/* Skin Type */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">피부 타입</h3>
                            <div className="flex flex-wrap gap-2">
                                {options.skinTypes.map((t) => (
                                    <Button
                                        key={t}
                                        variant={prefs.skin_type === t ? "default" : "chip"}
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() =>
                                            setPrefs({ ...prefs, skin_type: prefs.skin_type === t ? "" : t })
                                        }
                                    >
                                        {t}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Tone */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">톤</h3>
                            <div className="flex flex-wrap gap-2">
                                {options.tones.map((t) => (
                                    <Button
                                        key={t}
                                        variant={prefs.tone === t ? "default" : "chip"}
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() => setPrefs({ ...prefs, tone: prefs.tone === t ? "" : t })}
                                    >
                                        {t}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Concerns */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">고민 <span className="text-muted-foreground font-normal text-xs ml-1">(복수 선택 가능)</span></h3>
                            <div className="flex flex-wrap gap-2">
                                {options.concerns.map((c) => (
                                    <Button
                                        key={c}
                                        variant={prefs.concerns.includes(c) ? "default" : "chip"}
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() =>
                                            setPrefs({ ...prefs, concerns: toggleArray(prefs.concerns, c) })
                                        }
                                    >
                                        {c}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Fragrance Free Toggle */}
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-medium text-foreground">무향 선호</h3>
                            <button
                                type="button"
                                role="switch"
                                aria-checked={prefs.fragrance_free}
                                onClick={() => setPrefs({ ...prefs, fragrance_free: !prefs.fragrance_free })}
                                className={`relative w-10 h-5 rounded-full transition-colors ${prefs.fragrance_free ? "bg-primary" : "bg-muted-foreground/30"
                                    }`}
                            >
                                <span
                                    className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-background transition-transform ${prefs.fragrance_free ? "translate-x-5 shadow-sm" : ""
                                        }`}
                                />
                            </button>
                        </div>

                        {/* Exclude Ingredients */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">제외 성분 <span className="text-muted-foreground font-normal text-xs ml-1">(복수 선택 가능)</span></h3>
                            <div className="flex flex-wrap gap-2">
                                {options.excludeOpts.map((e) => (
                                    <Button
                                        key={e}
                                        variant={prefs.exclude_ingredients.includes(e) ? "default" : "chip"}
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() =>
                                            setPrefs({ ...prefs, exclude_ingredients: toggleArray(prefs.exclude_ingredients, e) })
                                        }
                                    >
                                        {e}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Budget */}
                        <div className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">예산</h3>
                            <div className="flex flex-wrap gap-2">
                                {options.budgets.map((b) => (
                                    <Button
                                        key={b}
                                        variant={prefs.budget_band === b ? "default" : "chip"}
                                        size="sm"
                                        className="rounded-full"
                                        onClick={() => setPrefs({ ...prefs, budget_band: prefs.budget_band === b ? "" : b })}
                                    >
                                        {b}
                                    </Button>
                                ))}
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                            <Button onClick={handleSave} variant="glow" className="flex-1 rounded-xl">
                                저장
                            </Button>
                            <Button onClick={handleReset} variant="outline" className="flex-1 rounded-xl">
                                초기화
                            </Button>
                        </div>
                    </motion.div>
                )}

                {tab === "logs" && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        {logs.length === 0 ? (
                            <div className="p-12 text-center text-muted-foreground bg-card border border-border rounded-xl">
                                검색 기록이 없습니다
                            </div>
                        ) : (
                            <div className="bg-card border border-border rounded-xl divide-y divide-border overflow-hidden">
                                {logs.map((log, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                                        <div className="flex flex-col gap-1 pr-4">
                                            <span className="text-base font-medium text-foreground truncate">
                                                "{log.query}"
                                            </span>
                                            <span className="text-xs text-muted-foreground">
                                                {new Date(log.created_at).toLocaleDateString("ko-KR")} • {log.result_count}개 결과
                                            </span>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRerun(log.query)}
                                            className="text-primary text-xs whitespace-nowrap"
                                        >
                                            다시 보기
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}
            </main>

            <Footer />
        </div>
    );
}
