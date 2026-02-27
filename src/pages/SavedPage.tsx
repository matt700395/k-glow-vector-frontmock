import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ArrowRight, HeartPulse, Heart } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogTitle,
} from "../components/ui/dialog";
import Header from "../components/Header";
import Footer from "../components/Footer";
import savedJson from "../data/routes/saved.json";

const categoryLabel: Record<string, string> = {
    skincare: "스킨케어",
    base: "베이스",
    lip: "립",
    eye: "아이",
    suncare: "선케어",
};

export default function SavedPage() {
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [compareMode, setCompareMode] = useState(false);
    const [selected, setSelected] = useState<string[]>([]);
    const [compareOpen, setCompareOpen] = useState(false);

    useEffect(() => {
        // If we had a real backend, we'd fetch saved products here.
        // For mockup, we just use the static json data.
        // The redirect logic is handled by ProtectedRoute, but let's double check.
        if (!isLoggedIn) {
            navigate("/auth?next=/saved", { replace: true });
            return;
        }

        setLoading(true);
        setTimeout(() => {
            setProducts(savedJson.view.savedProducts);
            setLoading(false);
        }, 500);
    }, [isLoggedIn, navigate]);

    const handleToggleCompareMode = () => {
        if (compareMode) {
            setCompareMode(false);
            setSelected([]);
        } else {
            setCompareMode(true);
        }
    };

    const handleSelectCompare = (id: string) => {
        setSelected((prev) => {
            if (prev.includes(id)) {
                return prev.filter((i) => i !== id);
            }
            if (prev.length >= 3) {
                return prev;
            }
            return [...prev, id];
        });
    };

    const handleUnsave = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setProducts((prev) => prev.filter((p) => p.id !== id));
        // If removing this from selection (in compare mode)
        setSelected((prev) => prev.filter((i) => i !== id));
    };

    const selectedProducts = products.filter((p) => selected.includes(p.id));

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={true} />
                <main className="flex-1 container max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-4">
                    <div className="flex justify-between items-center mb-6">
                        <div className="h-8 w-32 bg-muted rounded animate-pulse"></div>
                        <div className="h-8 w-24 bg-muted rounded animate-pulse"></div>
                    </div>
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-32 w-full bg-muted rounded-2xl animate-pulse"></div>
                    ))}
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header showSearch={true} />

            <main className="flex-1 container max-w-3xl mx-auto px-4 sm:px-6 py-6 pb-24 space-y-6">

                {products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
                        <div className="text-6xl mx-auto opacity-50 mb-2">📦</div>
                        <p className="text-lg text-muted-foreground font-medium">저장한 제품이 없습니다</p>
                        <Button
                            variant="glow"
                            className="rounded-full px-8 py-6"
                            onClick={() => navigate("/")}
                        >
                            <Search className="w-5 h-5 mr-2" /> 검색하러 가기
                        </Button>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center justify-between mb-2">
                            <h1 className="text-2xl font-bold text-foreground">저장한 제품</h1>
                            <Button
                                variant={compareMode ? "default" : "outline"}
                                size="sm"
                                className="rounded-full"
                                onClick={handleToggleCompareMode}
                            >
                                ⇄ 비교 모드
                            </Button>
                        </div>

                        <AnimatePresence>
                            {compareMode && selected.length > 0 && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: "auto" }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="bg-card border border-primary/20 p-4 rounded-xl flex items-center justify-between sticky top-[72px] z-20 shadow-sm"
                                >
                                    <span className="text-sm font-medium text-primary">
                                        {selected.length}/3 선택됨
                                    </span>
                                    <Button
                                        variant="glow"
                                        size="sm"
                                        className="rounded-full"
                                        disabled={selected.length < 2}
                                        onClick={() => setCompareOpen(true)}
                                    >
                                        비교 보기
                                    </Button>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-4">
                            <AnimatePresence>
                                {products.map((product) => (
                                    <motion.div
                                        key={product.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95, height: 0, marginBottom: 0, overflow: "hidden" }}
                                        transition={{ duration: 0.2 }}
                                        className={`flex items-stretch gap-4 p-4 rounded-2xl bg-card border shadow-sm transition-all
                      ${compareMode && selected.includes(product.id) ? "border-primary shadow-md bg-primary/5" : "border-border hover:shadow-md hover:border-border/80"}
                    `}
                                    >
                                        {/* Compare Checkbox */}
                                        {compareMode && (
                                            <div className="flex items-center pl-2">
                                                <button
                                                    onClick={() => handleSelectCompare(product.id)}
                                                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                            ${selected.includes(product.id) ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/30 bg-background"}
                          `}
                                                >
                                                    {selected.includes(product.id) && <span className="text-xs">✓</span>}
                                                </button>
                                            </div>
                                        )}

                                        {/* Image */}
                                        <div
                                            className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-muted overflow-hidden flex-shrink-0 cursor-pointer"
                                            onClick={() => !compareMode && navigate(`/p/${product.id}`)}
                                        >
                                            <img
                                                src={product.image_url}
                                                alt={product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 flex flex-col justify-between py-1">
                                            <div
                                                className={compareMode ? "" : "cursor-pointer"}
                                                onClick={() => !compareMode && navigate(`/p/${product.id}`)}
                                            >
                                                <div className="flex justify-between items-start gap-2">
                                                    <p className="text-xs font-semibold text-primary/80 mb-0.5">{product.brand}</p>
                                                    <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md flex-shrink-0">{product.price_band}</span>
                                                </div>
                                                <h4 className="text-sm font-bold text-foreground line-clamp-1">{product.name}</h4>
                                                <div className="flex flex-wrap gap-1.5 mt-2">
                                                    {product.tags.slice(0, 3).map((tag: string) => (
                                                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded border border-border bg-background text-muted-foreground">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-xs text-muted-foreground hover:text-destructive h-7 px-2 -ml-2 rounded-md"
                                                    onClick={(e) => handleUnsave(product.id, e)}
                                                >
                                                    <HeartPulse className="w-3.5 h-3.5 mr-1.5" /> 삭제
                                                </Button>
                                                {!compareMode && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-primary hover:text-primary hover:bg-primary/5 gap-1 pr-1 h-7 text-xs"
                                                        onClick={() => navigate(`/p/${product.id}`)}
                                                    >
                                                        상세 보기 <ArrowRight className="w-3.5 h-3.5" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        </div>
                    </>
                )}
            </main>

            <Footer />

            {/* Compare Modal */}
            <Dialog open={compareOpen} onOpenChange={setCompareOpen}>
                <DialogContent className="max-w-3xl w-[95vw] p-0 overflow-hidden flex flex-col max-h-[90vh]">
                    <div className="p-4 sm:p-6 border-b border-border flex items-center justify-between bg-card text-card-foreground">
                        <DialogTitle className="text-lg font-bold">제품 비교 ({selectedProducts.length}개)</DialogTitle>
                    </div>

                    <div className="overflow-auto flex-1 p-4 sm:p-6 bg-background">
                        <div className="min-w-[600px]">
                            <table className="w-full text-sm text-left border-collapse">
                                <thead>
                                    <tr>
                                        <th className="w-[120px] p-4 border-b border-border text-muted-foreground font-medium sticky left-0 bg-background z-10 shadow-[1px_0_0_0_border]">속성</th>
                                        {selectedProducts.map((p) => (
                                            <th key={p.id} className="w-1/3 p-4 border-b border-border bg-card align-top text-center rounded-t-xl">
                                                <div className="w-16 h-16 mx-auto rounded-lg overflow-hidden bg-muted mb-3 shadow-sm border border-border">
                                                    <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                                                </div>
                                                <p className="text-[10px] text-primary mb-1">{p.brand}</p>
                                                <p className="font-bold text-foreground leading-snug line-clamp-2">{p.name}</p>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border/50">
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-muted-foreground sticky left-0 bg-background shadow-[1px_0_0_0_border]">카테고리</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center">{categoryLabel[p.category] || p.category}</td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-muted-foreground sticky left-0 bg-background shadow-[1px_0_0_0_border]">가격대</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center">{p.price_band}</td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-muted-foreground sticky left-0 bg-background shadow-[1px_0_0_0_border]">마무리감</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center">{p.finish}</td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-muted-foreground sticky left-0 bg-background shadow-[1px_0_0_0_border]">톤 추천</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center">{p.tone_fit === "any" ? "모든 톤" : p.tone_fit}</td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors bg-primary/5">
                                        <td className="p-4 font-medium text-primary sticky left-0 bg-background shadow-[1px_0_0_0_border]">핵심 성분</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center text-xs leading-relaxed">
                                                {p.ingredients_top.slice(0, 3).join(", ")}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-destructive sticky left-0 bg-background shadow-[1px_0_0_0_border]">주의 성분</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4 text-center text-xs">
                                                {p.ingredients_caution.length > 0 ? (
                                                    <span className="text-destructive font-medium">{p.ingredients_caution.join(", ")}</span>
                                                ) : (
                                                    <span className="text-muted-foreground">없음</span>
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                    <tr className="hover:bg-muted/30 transition-colors">
                                        <td className="p-4 font-medium text-muted-foreground sticky left-0 bg-background shadow-[1px_0_0_0_border]">주요 특징</td>
                                        {selectedProducts.map((p) => (
                                            <td key={p.id} className="p-4">
                                                <div className="flex flex-wrap justify-center gap-1">
                                                    {p.tags.slice(0, 3).map((tag: string) => (
                                                        <span key={tag} className="text-[10px] px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        ))}
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="p-4 sm:p-6 border-t border-border bg-card">
                        <Button
                            variant="outline"
                            className="w-full rounded-xl py-6 font-medium"
                            onClick={() => setCompareOpen(false)}
                        >
                            닫기
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
