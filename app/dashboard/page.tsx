import { auth } from "@clerk/nextjs/server";
import { LinkManager } from "@/components/dashboard/link-manager";
import { getLinksForUser } from "@/data";

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksForUser(userId);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-10 sm:px-10 lg:px-12">
      <div className="mb-8 flex flex-col gap-2">
        <p className="text-sm font-medium text-primary">Your workspace</p>
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Link dashboard
        </h1>
        <p className="text-muted-foreground">
          Create, update, and keep track of the links you share.
        </p>
      </div>
      <LinkManager links={links} />
    </main>
  );
}
