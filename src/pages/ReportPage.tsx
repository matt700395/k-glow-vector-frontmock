import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Share2, FileText, Search, Sun, Moon } from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "../context/AuthContext";
import { Button } from "../components/ui/button";
import Header from "../components/Header";
import Footer from "../components/Footer";
import reportJson from "../data/routes/report.json";

export default function ReportPage() {
    const { reportId } = useParams<{ reportId: string }>();
    const navigate = useNavigate();
    const { isLoggedIn } = useAuth();

    const [report, setReport] = useState<any | null>(null);
    const [altProducts, setAltProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!isLoggedIn) {
            navigate(`/auth?next=/report/${reportId}`, { replace: true });
            return;
        }

        setLoading(true);
        setTimeout(() => {
            window.scrollTo(0, 0);
            const resolvedId = reportId?.startsWith("report-") ? "default" : reportId;
            const data = (reportJson.reports as any)[resolvedId ?? ""];
            if (data) {
                setReport(data);
                const alts = data.alternatives
                    .map((id: string) => (reportJson.alternativeProducts as any)[id])
                    .filter(Boolean);
                setAltProducts(alts);
            } else {
                setReport(null);
            }
            setLoading(false);
        }, 700);
    }, [reportId, isLoggedIn, navigate]);

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("링크가 복사되었습니다");
    };

    const handlePdf = () => {
        toast.info("PDF 다운로드는 준비 중입니다");
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={false} />
                <main className="flex-1 container max-w-3xl mx-auto px-4 py-8">
                    <div className="h-64 w-full bg-muted rounded-xl animate-pulse"></div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!report) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={false} />
                <main className="flex-1 flex flex-col items-center justify-center py-16 space-y-4 text-center">
                    <p className="text-4xl opacity-50 mb-2">😢</p>
                    <p className="text-muted-foreground text-lg">리포트를 찾을 수 없습니다.</p>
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

            <main className="flex-1 container max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-8">

                {/* Report Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-foreground mb-1 leading-tight">
                            {report.title}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {new Date(report.created_at).toLocaleDateString("ko-KR", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                            })}
                        </p>
                    </div>
                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                        <Button variant="outline" size="sm" className="rounded-full" onClick={handleShare}>
                            <Share2 className="w-4 h-4 mr-2" /> 공유
                        </Button>
                        <Button variant="outline" size="sm" className="rounded-full" onClick={handlePdf}>
                            <FileText className="w-4 h-4 mr-2" /> PDF
                        </Button>
                        <Button variant="glow" size="sm" className="rounded-full" onClick={() => navigate("/")}>
                            <Search className="w-4 h-4 mr-2" /> 새 검색
                        </Button>
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Summary Section */}
                    <section className="gradient-glow-subtle p-5 sm:p-6 rounded-2xl border border-primary/10 shadow-sm">
                        <h2 className="text-lg font-bold text-foreground mb-3">요약</h2>
                        <p className="text-sm text-foreground leading-relaxed">
                            {report.summary}
                        </p>
                    </section>

                    {/* AM/PM Routine Section */}
                    <section className="grid sm:grid-cols-2 gap-4">
                        {/* AM Routine */}
                        <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 shadow-sm">
                            <h3 className="text-base font-bold text-accent flex items-center gap-2 mb-4">
                                <Sun className="w-5 h-5 fill-accent" /> AM 루틴
                            </h3>
                            <ul className="space-y-3">
                                {report.routine_am.map((step: string, idx: number) => (
                                    <li key={idx} className="text-sm text-foreground flex items-start gap-2">
                                        <span className="text-muted-foreground font-mono text-xs mt-0.5">{idx + 1}.</span>
                                        <span>{step}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* PM Routine */}
                        <div className="rounded-2xl bg-card border border-border p-5 sm:p-6 shadow-sm">
                            <h3 className="text-base font-bold text-primary flex items-center gap-2 mb-4">
                                <Moon className="w-5 h-5 fill-primary" /> PM 루틴
                            </h3>
                            <ul className="space-y-3">
                                {report.routine_pm.map((step: string, idx: number) => (
                                    <li key={idx} className="text-sm text-foreground flex items-start gap-2">
                                        <span className="text-muted-foreground font-mono text-xs mt-0.5">{idx + 1}.</span>
                                        <span>{step}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Reasoning Section */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-bold text-foreground">조합 근거</h2>
                        <div className="bg-card rounded-2xl p-5 sm:p-6 border border-border shadow-sm">
                            <ul className="space-y-3">
                                {report.reasoning.map((reason: string, idx: number) => (
                                    <li key={idx} className="flex gap-3 text-sm text-foreground leading-relaxed">
                                        <span className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                                        <span>{reason}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </section>

                    {/* Warnings Section (if any) */}
                    {report.warnings && report.warnings.length > 0 && (
                        <section className="space-y-4">
                            <h2 className="text-lg font-bold text-destructive flex items-center gap-2">
                                <span className="text-xl">⚠️</span> 주의 조합
                            </h2>
                            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 sm:p-6">
                                <ul className="space-y-3">
                                    {report.warnings.map((warning: string, idx: number) => (
                                        <li key={idx} className="flex gap-3 text-sm text-destructive font-medium leading-relaxed">
                                            <span>•</span>
                                            <span>{warning}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </section>
                    )}

                    {/* Alternatives Section (if any) */}
                    {altProducts && altProducts.length > 0 && (
                        <section className="space-y-4 pt-4 border-t border-border/50">
                            <h2 className="text-lg font-bold text-foreground">대체 제품 제안</h2>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                                {altProducts.map((alt) => (
                                    <div
                                        key={alt.id}
                                        onClick={() => navigate(`/p/${alt.id}`)}
                                        className="flex flex-col gap-2 p-3 rounded-2xl bg-card border border-border cursor-pointer hover:border-primary/40 hover:shadow-md transition-all group"
                                    >
                                        <div className="w-full aspect-square rounded-xl bg-muted overflow-hidden">
                                            <img
                                                src={alt.image_url}
                                                alt={alt.name}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                            />
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-semibold text-primary/80 line-clamp-1">{alt.brand}</p>
                                            <h4 className="text-xs font-bold text-foreground line-clamp-2 leading-tight mt-0.5">{alt.name}</h4>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                </motion.div>
            </main>

            <Footer />
        </div>
    );
}
