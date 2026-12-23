import type { Metadata } from "next";
import { ClerkProvider, Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { ArrowRight, Link2 } from "lucide-react";
import { Suspense } from "react";
import { ClerkAuthButton } from "@/components/ClerkAuthButton";
import { ModeToggle } from "@/components/mode-toggle";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "TidyLink — Make every link a little better",
  description:
    "Create short, memorable links that are ready to go wherever your ideas take them.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ClerkProvider>
            <header className="border-b bg-background/90">
              <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-6 sm:gap-6 sm:px-10 lg:px-12">
                <Link
                  href="/#top"
                  className="flex shrink-0 items-center gap-2.5 font-semibold tracking-tight"
                  aria-label="TidyLink home"
                >
                  <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Link2 />
                  </span>
                  <span className="hidden text-lg min-[375px]:inline">
                    TidyLink
                  </span>
                </Link>
                <nav
                  aria-label="Main navigation"
                  className="hidden items-center gap-8 text-sm text-muted-foreground md:flex"
                >
                  <Link
                    className="transition-colors hover:text-foreground"
                    href="/#features"
                  >
                    Features
                  </Link>
                  <Link
                    className="transition-colors hover:text-foreground"
                    href="/#how-it-works"
                  >
                    How it works
                  </Link>
                </nav>
                <div className="flex items-center gap-2">
                  <ModeToggle />
                  <Suspense>
                    <Show when="signed-out">
                      <ClerkAuthButton
                        action="sign-in"
                        variant="ghost"
                        size="lg"
                      >
                        Log in
                      </ClerkAuthButton>
                      <ClerkAuthButton action="sign-up" size="lg">
                        Sign up
                        <ArrowRight data-icon="inline-end" />
                      </ClerkAuthButton>
                    </Show>
                    <Show when="signed-in">
                      <Link
                        href="/dashboard"
                        className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        Dashboard
                      </Link>
                      <UserButton />
                    </Show>
                  </Suspense>
                </div>
              </div>
            </header>
            {children}
          </ClerkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
