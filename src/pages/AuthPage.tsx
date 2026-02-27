import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import authJson from "../data/routes/auth.json";
import Header from "../components/Header";

export default function AuthPage() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { isLoggedIn, setIsLoggedIn } = useAuth();

    const nextPath = searchParams.get("next") ?? "/";
    const intent = searchParams.get("intent") ?? "";

    const [mode, setMode] = useState<"login" | "signup">("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [signupSuccess, setSignupSuccess] = useState(false);

    // Redirect if already logged in
    useEffect(() => {
        if (isLoggedIn) {
            navigate(decodeURIComponent(nextPath), { replace: true });
        }
    }, [isLoggedIn, navigate, nextPath]);

    const handleGoogleLogin = () => {
        setError("");
        setLoading(true);
        setTimeout(() => {
            setIsLoggedIn(true);
            navigate(decodeURIComponent(nextPath), { replace: true });
        }, 1000);
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError("");

        if (email.trim() === "" || password.trim() === "") {
            setError("이메일과 비밀번호를 입력해주세요");
            return;
        }
        if (password.length < 6) {
            setError("비밀번호는 6자 이상이어야 합니다");
            return;
        }

        setLoading(true);
        if (mode === "login") {
            setTimeout(() => {
                setIsLoggedIn(true);
                navigate(decodeURIComponent(nextPath), { replace: true });
            }, 800);
        } else {
            setTimeout(() => {
                setLoading(false);
                setSignupSuccess(true);
            }, 800);
        }
    };

    const intentMessage = intent ? (authJson.view.intentMessages as Record<string, string>)[intent] : null;

    if (signupSuccess) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header showSearch={false} />
                <main className="flex-1 flex items-center justify-center p-6">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center space-y-4 max-w-md w-full p-8 rounded-2xl bg-card border border-border shadow-sm"
                    >
                        <h2 className="text-2xl font-bold text-foreground mb-4">이메일을 확인해주세요 📧</h2>
                        <p className="text-muted-foreground text-sm">
                            <span className="font-semibold text-foreground">{email}</span>으로 인증 메일을 보냈습니다.
                            <br />메일의 링크를 클릭하면 가입이 완료됩니다.
                        </p>
                        <div className="pt-6">
                            <button
                                onClick={() => {
                                    setSignupSuccess(false);
                                    setMode("login");
                                    setPassword("");
                                }}
                                className="w-full inline-flex items-center justify-center rounded-xl border border-border bg-background px-4 py-2 text-sm font-medium hover:bg-accent transition-colors"
                            >
                                로그인으로 돌아가기
                            </button>
                        </div>
                    </motion.div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header showSearch={false} />

            <main className="flex-1 flex items-center justify-center py-12 px-4 sm:px-6">
                <div className="max-w-4xl w-full grid md:grid-cols-2 gap-8 lg:gap-12 pl-0 md:pl-4">

                    {/* Left Side: Value Proposition */}
                    <div className="hidden md:flex flex-col justify-center space-y-8 p-6 lg:p-10 rounded-2xl bg-muted/30">
                        <div className="mx-auto w-48 h-48 bg-primary/10 rounded-full flex items-center justify-center mb-4 text-primary relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent" />
                            <div className="relative z-10 font-bold text-4xl italic gradient-text">K-Glow</div>
                        </div>

                        <div className="space-y-4">
                            <h2 className="text-2xl font-bold">
                                <span className="gradient-text">K-Glow</span>와 함께
                            </h2>
                            <ul className="space-y-3">
                                {authJson.view.benefits.map((bt, idx) => (
                                    <li key={idx} className="flex items-center gap-3 text-muted-foreground">
                                        <span className="h-1.5 w-1.5 rounded-full bg-primary flex-shrink-0" />
                                        <span className="text-sm font-medium">{bt}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {intentMessage && (
                            <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                                <p className="text-sm text-primary font-medium">{intentMessage}</p>
                            </div>
                        )}
                    </div>

                    {/* Right Side: Auth Form */}
                    <div className="flex flex-col justify-center w-full max-w-sm mx-auto p-8 rounded-2xl bg-card border border-border shadow-sm">
                        <motion.div
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-6"
                        >
                            <div className="text-center space-y-2">
                                <h1 className="text-2xl font-bold tracking-tight">
                                    {mode === "login" ? "로그인" : "회원가입"}
                                </h1>
                                <p className="text-sm text-muted-foreground">
                                    {mode === "login"
                                        ? "다시 오신 것을 환영합니다."
                                        : "새로운 계정을 만들어보세요."}
                                </p>
                                {/* Mobile Intent Message */}
                                {intentMessage && (
                                    <p className="text-xs text-primary font-medium mt-2 md:hidden">
                                        {intentMessage}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-4">
                                <button
                                    onClick={handleGoogleLogin}
                                    disabled={loading}
                                    className="w-full inline-flex items-center justify-center rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent transition-colors disabled:opacity-50 disabled:pointer-events-none"
                                >
                                    <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    Google로 {mode === "login" ? "로그인" : "가입"}
                                </button>

                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <span className="w-full border-t border-border" />
                                    </div>
                                    <div className="relative flex justify-center text-xs uppercase">
                                        <span className="bg-card px-2 text-muted-foreground">또는</span>
                                    </div>
                                </div>

                                <form onSubmit={handleEmailSubmit} className="space-y-4">
                                    {mode === "signup" && (
                                        <input
                                            type="text"
                                            placeholder="이름 (선택)"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            disabled={loading}
                                            className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                                        />
                                    )}
                                    <input
                                        type="email"
                                        placeholder="이메일"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        disabled={loading}
                                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                                    />
                                    <input
                                        type="password"
                                        placeholder="비밀번호"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        disabled={loading}
                                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                                    />

                                    {error && (
                                        <p className="text-sm text-destructive text-center py-1">{error}</p>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground shadow glow-shadow hover:glow-shadow-lg transition-all disabled:opacity-50 disabled:pointer-events-none"
                                    >
                                        {loading ? "처리 중..." : mode === "login" ? "로그인" : "회원가입"}
                                    </button>
                                </form>
                            </div>

                            <div className="text-center">
                                <button
                                    onClick={() => {
                                        setMode(mode === "login" ? "signup" : "login");
                                        setError("");
                                    }}
                                    disabled={loading}
                                    className="text-xs text-muted-foreground hover:text-primary transition-colors disabled:opacity-50"
                                >
                                    {mode === "login" ? (
                                        <>계정이 없으신가요? <span className="font-medium underline underline-offset-4">회원가입</span></>
                                    ) : (
                                        <>이미 계정이 있으신가요? <span className="font-medium underline underline-offset-4">로그인</span></>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>

                </div>
            </main>
        </div>
    );
}
