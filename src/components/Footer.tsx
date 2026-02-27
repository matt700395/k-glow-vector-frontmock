import React from "react";

export default function Footer() {
    return (
        <footer className="border-t border-border mt-12 py-8 bg-background">
            <div className="container max-w-4xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
                <p>© 2026 K-Glow. All rights reserved.</p>
                <div className="flex items-center space-x-4">
                    <a href="#" className="hover:underline">서비스 소개</a>
                    <a href="#" className="hover:underline">개인정보 처리방침</a>
                    <a href="#" className="hover:underline">문의</a>
                </div>
            </div>
        </footer>
    );
}
