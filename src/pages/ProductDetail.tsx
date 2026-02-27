import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Heart, Share2, Sparkles, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "../components/ui/dialog";
import Header from "../components/Header";
import Footer from "../components/Footer";
import productDetailJson from "../data/routes/product-detail.json";

const categoryLabel: Record<string, string> = {
    skincare: "스킨케어",
    base: "베이스",
    lip: "립",
    eye: "아이",
    suncare: "선케어",
};

export default function ProductDetail() {
    const { productId } = useParams<{ productId: string }>();
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const [product, setProduct] = useState<any | null>(null);
    const [similar, setSimilar] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saved, setSaved] = useState(false);
    const [showIngredients, setShowIngredients] = useState(false);
    const [paymentOpen, setPaymentOpen] = useState(false);

    useEffect(() => {
        // Scroll to top when productId changes
        window.scrollTo(0, 0);
        setLoading(true);
        setShowIngredients(false);

        // Simulate network delay
        setTimeout(() => {
            const data = (productDetailJson.products as any)[productId || ""];
            if (data) {
                setProduct(data);
                const simIds = data.similar_ids || [];
                setSimilar(
                    simIds
                        .map((id: string) => (productDetailJson.products as any)[id])
                        .filter(Boolean)
                );
                // Assuming we look up 'saved' status from view.savedProductIds
                setSaved(productDetailJson.view.savedProductIds.includes(productId!));
            } else {
                setProduct(null);
            }
            setLoading(false);
        }, 800);
    }, [productId]);

    const handleSaveToggle = () => {
        if (!isLoggedIn) {
            navigate(`/auth?next=/p/${productId}&intent=save`);
            return;
        }
        setSaved(!saved);
        toast.success(saved ? "저장이 해제되었습니다" : "제품이 저장되었습니다");
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("링크가 복사되었습니다");
    };

    const handleOpenPayment = () => {
        if (!isLoggedIn) {
            navigate(`/auth?next=/p/${productId}&intent=buy_report`);
            return;
        }
        setPaymentOpen(true);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={true} />
                <main className="flex-1 container max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-8 animate-pulse">
                    <div className="h-6 w-16 bg-muted rounded"></div>
                    <div className="h-64 sm:h-80 w-full bg-muted rounded-2xl"></div>
                    <div className="space-y-4">
                        <div className="h-6 w-1/3 bg-muted rounded"></div>
                        <div className="h-4 w-1/4 bg-muted rounded"></div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!product) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={true} />
                <main className="flex-1 flex flex-col items-center justify-center py-16 space-y-4 text-center">
                    <p className="text-4xl opacity-50 mb-2">😢</p>
                    <p className="text-muted-foreground text-lg">제품을 찾을 수 없습니다.</p>
                    <Button variant="outline" onClick={() => navigate("/")} className="mt-4">
                        홈으로
                    </Button>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header showSearch={true} />

            <main className="flex-1 container max-w-4xl mx-auto px-4 sm:px-6 py-6 space-y-8">

                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors w-fit"
                >
                    <ArrowLeft className="w-4 h-4" />
                    뒤로
                </button>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-10"
                >
                    {/* Hero Section */}
                    <div className="flex flex-col sm:flex-row gap-6 sm:gap-10">
                        <div className="w-full sm:w-1/2 md:w-[320px] aspect-square rounded-2xl bg-muted overflow-hidden flex-shrink-0">
                            <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="flex flex-col flex-1 justify-center space-y-6">
                            <div>
                                <p className="text-primary font-semibold mb-2">{product.brand}</p>
                                <h1 className="text-2xl sm:text-3xl font-bold text-foreground leading-tight">
                                    {product.name}
                                </h1>

                                <div className="flex flex-wrap gap-2 mt-4">
                                    <span className="px-3 py-1 rounded-full bg-muted text-foreground text-xs font-medium">
                                        {categoryLabel[product.category] || product.category}
                                    </span>
                                    <span className="px-3 py-1 rounded-full bg-muted text-foreground text-xs font-medium">
                                        {product.finish}
                                    </span>
                                    <span className="px-3 py-1 rounded-full bg-muted text-foreground text-xs font-medium">
                                        {product.tone_fit === "any" ? "모든 톤" : product.tone_fit}
                                    </span>
                                    <span className="px-3 py-1 rounded-full bg-muted text-foreground text-xs font-medium">
                                        {product.price_band}
                                    </span>
                                </div>
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-border/50">
                                <Button
                                    variant={saved ? "default" : "outline"}
                                    className="rounded-full gap-2 flex-1 sm:flex-none sm:w-32"
                                    onClick={handleSaveToggle}
                                >
                                    <Heart className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
                                    {saved ? "저장됨" : "저장"}
                                </Button>
                                <Button
                                    variant="outline"
                                    size="icon"
                                    className="rounded-full"
                                    onClick={handleShare}
                                >
                                    <Share2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Reasoning Section */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold text-foreground">추천 근거</h2>
                        <div className="gradient-glow-subtle p-5 sm:p-6 rounded-2xl space-y-4 shadow-sm border border-primary/10">
                            <p className="text-sm font-medium leading-relaxed">
                                {product.explain_short}
                            </p>
                            <ul className="space-y-2 text-sm text-muted-foreground pt-2">
                                <li className="flex gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                    수분충전에 효과적인 핵심 성분 함유
                                </li>
                                <li className="flex gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                                    민감 피부에도 자극 적은 순한 진정 효과
                                </li>
                            </ul>
                        </div>
                    </section>

                    {/* Ingredients Section */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold text-foreground">성분 요약</h2>
                        <div className="bg-card rounded-2xl p-5 sm:p-6 border border-border space-y-4">
                            <div className="flex flex-col gap-2 text-sm">
                                <div className="flex items-start gap-2">
                                    <span className="font-semibold text-foreground min-w-[70px]">핵심 성분:</span>
                                    <span className="text-muted-foreground">{product.ingredients_top.join(", ")}</span>
                                </div>
                                <div className="flex items-start gap-2">
                                    <span className="font-semibold text-foreground min-w-[70px]">주의 성분:</span>
                                    <span className={product.ingredients_caution.length > 0 ? "text-destructive font-medium" : "text-muted-foreground"}>
                                        {product.ingredients_caution.length > 0 ? product.ingredients_caution.join(", ") : "없음"}
                                    </span>
                                </div>
                            </div>

                            <div className="pt-2">
                                <button
                                    onClick={() => setShowIngredients(!showIngredients)}
                                    className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                                >
                                    전체 성분 보기
                                    <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${showIngredients ? "rotate-180" : ""}`} />
                                </button>
                                <AnimatePresence>
                                    {showIngredients && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: "auto" }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="overflow-hidden"
                                        >
                                            <div className="mt-4 text-xs text-muted-foreground bg-muted p-4 rounded-xl leading-relaxed">
                                                정제수, 글리세린, 부틸렌글라이콜, {product.ingredients_top.join(", ")}, {product.ingredients_caution.join(", ")}, 1,2-헥산다이올, 카보머, 트로메타민, 에틸헥실글리세린, 다이소듐이디티에이
                                                (이 정보는 목업용 더미 데이터입니다.)
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </section>

                    {/* Texture Section */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold text-foreground">사용감 / 제형</h2>
                        <div className="space-y-4">
                            <div className="flex flex-wrap gap-2">
                                {product.tags.slice(0, 4).map((tag: string) => (
                                    <span key={tag} className="text-xs px-3 py-1.5 rounded-full bg-card border border-border text-foreground">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                            <p className="text-sm text-muted-foreground">
                                {product.texture_desc}
                            </p>
                        </div>
                    </section>

                    {/* Similar Products */}
                    {similar.length > 0 && (
                        <section className="space-y-4 pt-4 border-t border-border/50">
                            <h2 className="text-lg font-bold text-foreground">유사 제품</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                                {similar.map((sim, idx) => (
                                    <div
                                        key={sim.id}
                                        onClick={() => navigate(`/p/${sim.id}`)}
                                        className="flex flex-col gap-2 p-3 rounded-2xl bg-card border border-border cursor-pointer hover:shadow-md hover:border-primary/30 transition-all group"
                                    >
                                        <div className="w-full aspect-square rounded-xl bg-muted overflow-hidden">
                                            <img
                                                src={sim.image_url}
                                                alt={sim.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold text-primary/80 line-clamp-1">{sim.brand}</p>
                                            <h4 className="text-xs font-bold text-foreground line-clamp-2 leading-tight mt-0.5">{sim.name}</h4>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Routine Report CTA */}
                    <section className="pt-8 pb-12">
                        <div className="rounded-3xl gradient-glow p-8 text-center flex flex-col items-center space-y-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-8 opacity-10 blur-xl pointer-events-none">
                                <Sparkles className="w-32 h-32 text-primary" />
                            </div>
                            <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center text-primary relative z-10">
                                <Sparkles className="w-6 h-6" />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-xl font-bold text-foreground mb-2">이 제품 포함 루틴 리포트 만들기</h3>
                                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                                    AI가 AM/PM 루틴, 시너지 성분, 주의 조합, 대체 제품을 자세히 분석합니다.
                                </p>
                            </div>
                            <Button
                                variant="secondary"
                                size="lg"
                                className="rounded-full shadow-lg hover:shadow-xl transition-shadow w-full sm:w-auto relative z-10 font-bold"
                                onClick={handleOpenPayment}
                            >
                                리포트 만들기 — ₩4,900
                            </Button>
                        </div>
                    </section>

                </motion.div>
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
                        이 제품을 포함한 맞춤형 AI 루틴 생성을 시작합니다.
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
