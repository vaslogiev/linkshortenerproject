import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Globe2,
  Link2,
  MousePointer2,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ClerkAuthButton } from "@/components/ClerkAuthButton";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "cn";

const links = [
  {
    title: "Product launch",
    shortUrl: "tidy.link/launch",
    clicks: "2,481",
    color: "bg-primary",
  },
  {
    title: "Creator newsletter",
    shortUrl: "tidy.link/notes",
    clicks: "1,036",
    color: "bg-foreground",
  },
  {
    title: "Community invite",
    shortUrl: "tidy.link/hello",
    clicks: "864",
    color: "bg-muted-foreground",
  },
];

const features = [
  {
    icon: Link2,
    title: "Links that look the part",
    description:
      "Turn long, messy URLs into short links that are easy to remember and lovely to share.",
  },
  {
    icon: BarChart3,
    title: "Know what’s working",
    description:
      "See how your links perform at a glance and understand what’s getting people to click.",
  },
  {
    icon: Globe2,
    title: "Make it your own",
    description:
      "Give every campaign a little more personality with memorable links on your own domain.",
  },
];

export default function Home() {
  return (
    <main id="top">
      <section className="relative isolate overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-36 -top-32 -z-10 size-[30rem] rounded-full bg-primary/10 blur-3xl"
        />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-16 sm:px-10 sm:pb-28 sm:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16 lg:px-12 lg:pt-28">
          <div className="flex flex-col items-start">
            <Badge
              variant="secondary"
              className="mb-7 gap-2 rounded-full px-3 py-1.5"
            >
              <Sparkles data-icon="inline-start" />A little link magic
            </Badge>
            <h1 className="max-w-2xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] sm:text-6xl lg:text-7xl">
              Make every link a{" "}
              <span className="text-primary">little better.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground sm:text-xl">
              Create short, memorable links that are ready to go wherever your
              ideas take them.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <ClerkAuthButton
                action="sign-up"
                size="lg"
                className="h-12 px-6 text-base"
              >
                Get started for free
                <ArrowRight data-icon="inline-end" />
              </ClerkAuthButton>
              <a
                href="#how-it-works"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-12 px-6 text-base",
                )}
              >
                See how it works
              </a>
            </div>
            <div className="mt-7 flex items-center gap-2 text-sm text-muted-foreground">
              <Check className="text-primary" />
              <span>Start free. No credit card needed.</span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-2xl">
            <div
              aria-hidden="true"
              className="absolute -left-7 top-16 hidden size-20 rounded-3xl border border-primary/15 bg-background/80 shadow-sm sm:block"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-8 -right-6 hidden size-28 rounded-full border border-primary/15 sm:block"
            />
            <Card className="relative rounded-2xl border-0 shadow-xl shadow-foreground/10 ring-1 ring-foreground/10">
              <CardHeader className="gap-5 px-6 pb-5 pt-6 sm:px-8 sm:pt-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <Badge variant="outline" className="mb-3 rounded-full">
                      A sample dashboard
                    </Badge>
                    <CardTitle className="text-xl sm:text-2xl">
                      Your links, in one place
                    </CardTitle>
                    <CardDescription className="mt-1">
                      A clear view of the links you share.
                    </CardDescription>
                  </div>
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Link2 />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div className="rounded-xl bg-muted/70 p-3 sm:p-4">
                    <p className="text-xs text-muted-foreground">
                      Total clicks
                    </p>
                    <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                      4,381
                    </p>
                    <p className="mt-1 flex items-center gap-1 text-xs text-primary">
                      <ArrowUpRight />
                      18% this week
                    </p>
                  </div>
                  <div className="rounded-xl bg-muted/70 p-3 sm:p-4">
                    <p className="text-xs text-muted-foreground">
                      Active links
                    </p>
                    <p className="mt-1 text-xl font-semibold tracking-tight sm:text-2xl">
                      24
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      across 3 campaigns
                    </p>
                  </div>
                  <div className="col-span-2 flex items-center justify-between rounded-xl bg-primary p-3 text-primary-foreground sm:col-span-1 sm:flex-col sm:items-start sm:p-4">
                    <div className="flex items-center gap-2 text-xs opacity-85">
                      <MousePointer2 />
                      Click-through rate
                    </div>
                    <p className="text-xl font-semibold tracking-tight sm:mt-2 sm:text-2xl">
                      8.6%
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-6 pb-6 sm:px-8 sm:pb-8">
                <Separator className="mb-4" />
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium">Recent links</p>
                  <p className="text-xs text-muted-foreground">Last 7 days</p>
                </div>
                <div className="flex flex-col">
                  {links.map((link, index) => (
                    <div key={link.shortUrl}>
                      {index > 0 && <Separator />}
                      <div className="flex items-center gap-3 py-3">
                        <div
                          className={`size-9 shrink-0 rounded-lg ${link.color} opacity-90`}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {link.title}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {link.shortUrl}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="text-sm font-medium">{link.clicks}</p>
                          <p className="text-xs text-muted-foreground">
                            clicks
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            <div className="absolute -bottom-5 left-5 hidden items-center gap-3 rounded-xl border bg-background px-4 py-3 shadow-lg sm:flex">
              <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check />
              </div>
              <div>
                <p className="text-sm font-medium">Your link is ready</p>
                <p className="text-xs text-muted-foreground">
                  tidy.link/launch
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="border-y bg-muted/40"
        aria-labelledby="features-heading"
      >
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-10 sm:py-24 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
              Less link. More lovely.
            </p>
            <h2
              id="features-heading"
              className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl"
            >
              The little details make a big difference.
            </h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
              Everything you need to share links with confidence, without
              getting in your way.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {features.map(({ icon: Icon, title, description }, index) => (
              <Card
                key={title}
                className="border-0 shadow-sm ring-1 ring-foreground/10"
              >
                <CardHeader>
                  <div className="mb-3 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon />
                  </div>
                  <CardTitle className="text-lg">{title}</CardTitle>
                  <CardDescription className="text-sm leading-6">
                    {description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="mt-auto">
                  <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                    <span className="flex size-6 items-center justify-center rounded-full bg-muted">
                      0{index + 1}
                    </span>
                    Made for the way you share
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="how-it-works"
        className="mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-10 sm:py-24 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-20 lg:px-12"
      >
        <div>
          <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">
            Easy as 1, 2, done
          </p>
          <h2 className="mt-4 max-w-lg text-3xl font-semibold tracking-tight sm:text-4xl">
            From too long to just right.
          </h2>
          <p className="mt-4 max-w-lg text-base leading-7 text-muted-foreground sm:text-lg">
            A good link should take seconds to make and feel great to share.
            That’s the whole idea.
          </p>
          <a
            href="#get-started"
            className={cn(
              buttonVariants({ variant: "link" }),
              "mt-5 h-auto px-0 text-base",
            )}
          >
            Make your first link
            <ArrowRight data-icon="inline-end" />
          </a>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card className="border-0 bg-muted/60 shadow-none ring-1 ring-foreground/10">
            <CardHeader>
              <Badge
                variant="secondary"
                className="mb-3 size-8 rounded-full p-0"
              >
                1
              </Badge>
              <CardTitle className="text-lg">Add your long link</CardTitle>
              <CardDescription className="leading-6">
                Start with any link you want to share.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="truncate rounded-lg border bg-background px-3 py-2.5 text-xs text-muted-foreground">
                yourbrand.com/pages/our-big-news…
              </div>
            </CardContent>
          </Card>
          <Card className="border-0 bg-primary text-primary-foreground shadow-none sm:translate-y-10">
            <CardHeader>
              <Badge
                variant="secondary"
                className="mb-3 size-8 rounded-full bg-primary-foreground/15 p-0 text-primary-foreground"
              >
                2
              </Badge>
              <CardTitle className="text-lg">Share the shorter one</CardTitle>
              <CardDescription className="leading-6 text-primary-foreground/75">
                Copy your tidy link and send it anywhere.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between gap-2 rounded-lg bg-primary-foreground/10 px-3 py-2.5 text-xs">
                <span>tidy.link/our-news</span>
                <Check />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section
        id="get-started"
        className="px-6 pb-20 sm:px-10 sm:pb-24 lg:px-12"
      >
        <Card className="mx-auto max-w-7xl overflow-hidden border-0 bg-foreground text-background shadow-none">
          <CardContent className="relative flex flex-col items-start justify-between gap-8 px-7 py-10 sm:px-10 sm:py-12 lg:flex-row lg:items-center lg:px-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-28 size-72 rounded-full border border-background/10"
            />
            <div className="relative">
              <p className="text-sm font-medium text-background/65">
                Your next great link starts here
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Ready to make sharing a little simpler?
              </h2>
            </div>
            <ClerkAuthButton
              action="sign-up"
              variant="secondary"
              size="lg"
              className="relative h-12 shrink-0 px-6 text-base"
            >
              Create your free account
              <ArrowUpRight data-icon="inline-end" />
            </ClerkAuthButton>
          </CardContent>
        </Card>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
          <p>TidyLink. Make links lovely.</p>
          <a
            className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
            href="#top"
          >
            Back to top
            <ArrowDown className="rotate-180" />
          </a>
        </div>
      </footer>
    </main>
  );
}
