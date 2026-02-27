import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, SlidersHorizontal, Sparkles, Heart, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "../components/ui/dialog";
import Header from "../components/Header";
import Footer from "../components/Footer";
import searchJson from "../data/routes/search.json";

export default function SearchPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const q = searchParams.get("q") || "";

    // State
    const [results, setResults] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] = useState<string>("all");
    const [visibleCount, setVisibleCount] = useState(10);
    const [savedIds, setSavedIds] = useState<string[]>([]);
    const [paymentOpen, setPaymentOpen] = useState(false);
    const [loadingStep, setLoadingStep] = useState(0);

    // Initialization & Loading Logic
    useEffect(() => {
        if (!q) {
            navigate("/", { replace: true });
            return;
        }

        setLoading(true);
        setActiveCategory("all");
        setVisibleCount(10);
        setLoadingStep(0);

        const stepInterval = setInterval(() => {
            setLoadingStep((prev) => (prev < 3 ? prev + 1 : prev));
        }, 500);

        const timer = setTimeout(() => {
            setResults(searchJson.results);
            setSavedIds(searchJson.view.savedProductIds);
            setLoading(false);
            clearInterval(stepInterval);
        }, 1500);

        return () => {
            clearTimeout(timer);
            clearInterval(stepInterval);
        };
    }, [q, navigate]);

    // Derived State
    const categories = [
        { id: "all", label: "전체" },
        ...Object.entries(searchJson.view.categoryLabels).map(([id, label]) => ({ id, label })),
    ];

    const filteredResults = activeCategory === "all"
        ? results
        : results.filter(p => p.category === activeCategory);

    const visibleResults = filteredResults.slice(0, visibleCount);
    const meta = searchJson.search_meta;

    // Handlers
    const handleSaveToggle = (id: string) => {
        if (!isLoggedIn) {
            navigate(`/auth?next=/search?q=${encodeURIComponent(q)}&intent=save`);
            return;
        }
        setSavedIds((prev) =>
            prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
        );
    };

    const handleOpenPayment = () => {
        if (!isLoggedIn) {
            navigate(`/auth?next=/search?q=${encodeURIComponent(q)}&intent=buy_report`);
            return;
        }
        setPaymentOpen(true);
    };

    // Rendering Loading Steps
    const renderLoadingSteps = () => {
        const steps = [
            "쿼리 분석 중...",
            "벡터 검색 중...",
            "개인화 필터링 중...",
        ];

        return (
            <div className="w-full max-w-lg mx-auto py-20 px-4 space-y-6">
                <h3 className="text-xl font-bold text-center mb-8">AI가 제품을 분석하는 중...</h3>
                <div className="space-y-4">
                    {steps.map((text, idx) => {
                        const isActive = loadingStep === idx;
                        const isDone = loadingStep > idx;
                        return (
                            <div key={idx} className={`flex items-center gap-3 ${isDone ? "text-primary font-medium" : isActive ? "text-muted-foreground animate-pulse" : "text-muted-foreground/30"
                                }`}>
                                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${isDone ? "bg-primary text-primary-foreground" : isActive ? "border-2 border-primary text-primary" : "border-2 border-muted"
                                    }`}>
                                    {isDone ? "✓" : idx + 1}
                                </div>
                                <span>{text}</span>
                            </div>
                        );
                    })}
                </div>
                <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden mt-6">
                    <motion.div
                        className="h-full bg-primary"
                        initial={{ width: "0%" }}
                        animate={{ width: `${(loadingStep / 3) * 100}%` }}
                        transition={{ duration: 0.5 }}
                    />
                </div>
            </div>
        );
    };

    // Render Content
    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header showSearch={true} />

            <main className="flex-1 container max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-8">
                {loading ? (
                    renderLoadingSteps()
                ) : filteredResults.length === 0 ? (
                    <div className="py-24 text-center space-y-6">
                        <div className="text-6xl mx-auto opacity-50 mb-6">😢</div>
                        <h2 className="text-xl font-semibold text-muted-foreground">결과가 없습니다</h2>
                        <Button variant="outline" onClick={() => setActiveCategory("all")} className="mt-4">
                            필터 초기화
                        </Button>
                    </div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-8"
                    >
                        {/* Search Insight */}
                        <div className="gradient-glow-subtle p-5 sm:p-6 rounded-2xl border border-primary/10">
                            <h3 className="text-sm font-bold text-primary flex items-center gap-2 mb-3">
                                <Sparkles className="w-4 h-4" /> AI 검색 인사이트
                            </h3>
                            <div className="space-y-3 text-sm">
                                <p>
                                    <span className="font-semibold text-foreground">"{q}"</span>에 대해 {meta.results_after_filter}개 제품을 찾았습니다.
                                </p>
                                <p className="text-muted-foreground">
                                    <span className="text-foreground font-medium">상위 브랜드:</span> {meta.top_brands.join(", ")}
                                </p>
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <span className="text-muted-foreground font-medium mr-1">주요 태그:</span>
                                    {meta.top_tags.map(tag => (
                                        <span key={tag} className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
                                            #{tag}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Filter Bar */}
                        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                            <SlidersHorizontal className="w-4 h-4 text-muted-foreground mr-2 flex-shrink-0" />
                            {categories.map(cat => (
                                <Button
                                    key={cat.id}
                                    variant={activeCategory === cat.id ? "default" : "chip"}
                                    size="sm"
                                    onClick={() => {
                                        setActiveCategory(cat.id);
                                        setVisibleCount(10);
                                    }}
                                    className="rounded-full flex-shrink-0"
                                >
                                    {cat.label}
                                </Button>
                            ))}
                        </div>

                        <div className="text-sm text-muted-foreground px-1 pb-2 border-b border-border/50">
                            "{q}" 검색 결과 {filteredResults.length}개
                        </div>

                        {/* Product List */}
                        <div className="space-y-4">
                            <AnimatePresence>
                                {visibleResults.map((product, idx) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.05 }}
                                        className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl bg-card border border-border shadow-sm hover:shadow-md transition-shadow group"
                                    >
                                        <div className="w-full sm:w-24 h-24 sm:h-auto rounded-xl bg-muted overflow-hidden flex-shrink-0">
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </div>
                                        <div className="flex-1 flex flex-col justify-between">
                                            <div>
                                                <div className="flex justify-between items-start gap-2">
                                                    <div>
                                                        <p className="text-xs font-semibold text-primary/80 mb-1">{product.brand}</p>
                                                        <h4 className="text-base font-bold text-foreground line-clamp-1">{product.name}</h4>
                                                    </div>
                                                    <span className="text-xs text-muted-foreground whitespace-nowrap bg-muted px-2 py-1 rounded-md">{product.price_band}</span>
                                                </div>
                                                <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                                                    {product.explain_short}
                                                </p>
                                                <div className="flex flex-wrap gap-1.5 mt-3">
                                                    {product.tags.slice(0, 3).map((tag: string) => (
                                                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded border border-border bg-background text-muted-foreground">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between mt-4 sm:mt-0 pt-3 sm:pt-4">
                                                <Button
                                                    variant={savedIds.includes(product.id) ? "default" : "outline"}
                                                    size="sm"
                                                    className="rounded-full gap-2"
                                                    onClick={() => handleSaveToggle(product.id)}
                                                >
                                                    <Heart className={`w-4 h-4 ${savedIds.includes(product.id) ? "fill-current" : ""}`} />
                                                    {savedIds.includes(product.id) ? "저장됨" : "저장"}
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-primary hover:text-primary hover:bg-primary/5 gap-1 pr-1"
                                                    onClick={() => navigate(`/p/${product.id}`)}
                                                >
                                                    상세 보기 <ArrowRight className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>

                        {/* Load More Button */}
                        {visibleCount < filteredResults.length && (
                            <Button
                                variant="outline"
                                className="w-full max-w-xs mx-auto block mt-8"
                                onClick={() => setVisibleCount(prev => prev + 10)}
                            >
                                더 보기
                            </Button>
                        )}

                        {/* Premium Report CTA */}
                        <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 flex flex-col items-center text-center space-y-6">
                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold mb-2">프리미엄 루틴 리포트 만들기</h3>
                                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                                    AI가 AM/PM 루틴, 성분 시너지, 주의 조합, 대체 제품을 꼼꼼하게 분석해 드립니다.
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                size="lg"
                                className="rounded-full shadow-md hover:shadow-lg w-full sm:w-auto"
                                onClick={handleOpenPayment}
                            >
                                <Sparkles className="w-4 h-4 mr-2" />
                                프리미엄 루틴 리포트 만들기 — ₩4,900
                            </Button>
                        </div>
                    </motion.div>
                )}
            </main>

            <Footer />

            {/* Payment Modal */}
            <Dialog open={paymentOpen} onOpenChange={setPaymentOpen}>
                <DialogContent className="max-w-sm text-center space-y-4 p-8">
                    <DialogTitle className="sr-only">결제 모달</DialogTitle>
                    <p className="text-5xl mb-2">✨</p>
                    <p className="text-lg font-bold">프리미엄 루틴 리포트</p>
                    <p className="text-2xl font-black text-primary my-4">₩4,900</p>
                    <p className="text-sm text-muted-foreground mb-8">
                        AI가 맞춤형 스킨케어/메이크업 루틴을 분석합니다.
                    </p>
                    <div className="space-y-3 pt-4">
                        <Button
                            variant="glow"
                            className="w-full rounded-xl py-6 text-base"
                            onClick={() => {
                                setPaymentOpen(false);
                                navigate(`/report/report-${Date.now()}`);
                            }}
                        >
                            결제 완료 (시뮬레이션)
                        </Button>
                        <Button
                            variant="ghost"
                            className="w-full rounded-xl"
                            onClick={() => setPaymentOpen(false)}
                        >
                            닫기
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
