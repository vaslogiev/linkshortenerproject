"use client";

import { useState, useTransition, type FormEvent } from "react";
import {
  ArrowUpRight,
  Link2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createLinkAction, deleteLinkAction, updateLinkAction } from "@/app/actions/links";
import type { LinkRecord } from "@/data/links";

type LinkManagerProps = {
  links: LinkRecord[];
};

function getSafeDestination(value: string): string | null {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:"
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export function LinkManager({ links }: LinkManagerProps) {
  const [isPending, startTransition] = useTransition();
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<LinkRecord | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const totalClicks = links.reduce((total, link) => total + link.clickCount, 0);

  function openCreateDialog() {
    setEditingLink(null);
    setEditorError(null);
    setIsEditorOpen(true);
  }

  function openEditDialog(link: LinkRecord) {
    setEditingLink(link);
    setEditorError(null);
    setIsEditorOpen(true);
  }

  function closeEditor(open: boolean) {
    if (isPending) return;
    setIsEditorOpen(open);
    if (!open) {
      setEditingLink(null);
      setEditorError(null);
    }
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const input = {
      originalUrl: String(formData.get("originalUrl") ?? ""),
      shortCode: String(formData.get("shortCode") ?? ""),
    };

    startTransition(async () => {
      setEditorError(null);
      try {
        const result = editingLink
          ? await updateLinkAction({ ...input, id: editingLink.id })
          : await createLinkAction(input);

        if (result.error) {
          setEditorError(result.error);
          return;
        }

        setIsEditorOpen(false);
        setEditingLink(null);
      } catch {
        setEditorError("Could not save this link. Please try again.");
      }
    });
  }

  function handleDelete() {
    if (!deleteTarget) return;

    startTransition(async () => {
      setOperationError(null);
      try {
        const result = await deleteLinkAction({ id: deleteTarget.id });
        if (result.error) {
          setOperationError(result.error);
          setDeleteTarget(null);
          return;
        }
        setDeleteTarget(null);
      } catch {
        setOperationError("Could not delete this link. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-6">
      {operationError && (
        <Alert variant="destructive">
          <AlertDescription>{operationError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription>Your links</CardDescription>
            <CardTitle className="text-3xl">{links.length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>Total clicks</CardDescription>
            <CardTitle className="text-3xl">{totalClicks.toLocaleString()}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <CardTitle>All links</CardTitle>
            <CardDescription>Manage the links you have created.</CardDescription>
          </div>
          <Button onClick={openCreateDialog} disabled={isPending}>
            <Plus data-icon="inline-start" />
            Create link
          </Button>
        </CardHeader>
        <CardContent>
          {links.length === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Link2 />
                </EmptyMedia>
                <EmptyTitle>No links yet</EmptyTitle>
                <EmptyDescription>
                  Create your first short link to start organizing what you share.
                </EmptyDescription>
              </EmptyHeader>
              <Button onClick={openCreateDialog} disabled={isPending}>
                <Plus data-icon="inline-start" />
                Create your first link
              </Button>
            </Empty>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Short code</TableHead>
                  <TableHead>Destination</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {links.map((link) => {
                  const destination = getSafeDestination(link.originalUrl);

                  return (
                    <TableRow key={link.id}>
                      <TableCell>
                        <Badge variant="secondary">{link.shortCode}</Badge>
                      </TableCell>
                      <TableCell className="max-w-80">
                        {destination ? (
                          <a
                            href={destination}
                            target="_blank"
                            rel="noreferrer"
                            className="flex min-w-0 items-center gap-1.5 hover:underline"
                          >
                            <span className="truncate">{link.originalUrl}</span>
                            <ArrowUpRight className="shrink-0" />
                          </a>
                        ) : (
                          <span className="truncate">{link.originalUrl}</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        {link.clickCount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Intl.DateTimeFormat(undefined, {
                          dateStyle: "medium",
                        }).format(new Date(link.createdAt))}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Edit ${link.shortCode}`}
                            onClick={() => openEditDialog(link)}
                            disabled={isPending}
                          >
                            <Pencil />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${link.shortCode}`}
                            onClick={() => {
                              setOperationError(null);
                              setDeleteTarget(link);
                            }}
                            disabled={isPending}
                          >
                            <Trash2 />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditorOpen} onOpenChange={closeEditor}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingLink ? "Edit link" : "Create a link"}</DialogTitle>
            <DialogDescription>
              Add a destination URL and choose a short code people can remember.
            </DialogDescription>
          </DialogHeader>
          {editorError && (
            <Alert variant="destructive">
              <AlertDescription>{editorError}</AlertDescription>
            </Alert>
          )}
          <form key={editingLink?.id ?? "new-link"} onSubmit={handleSave}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="originalUrl">Destination URL</FieldLabel>
                <Input
                  id="originalUrl"
                  name="originalUrl"
                  type="url"
                  placeholder="https://example.com/your-page"
                  defaultValue={editingLink?.originalUrl ?? ""}
                  required
                  disabled={isPending}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="shortCode">Short code</FieldLabel>
                <Input
                  id="shortCode"
                  name="shortCode"
                  placeholder="Leave blank to generate one"
                  defaultValue={editingLink?.shortCode ?? ""}
                  maxLength={12}
                  disabled={isPending}
                />
                <FieldDescription>
                  Use up to 12 letters, numbers, hyphens, or underscores.
                </FieldDescription>
              </Field>
            </FieldGroup>
            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => closeEditor(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : editingLink ? "Save changes" : "Create link"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this link?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes{" "}
              <span className="font-medium text-foreground">
                {deleteTarget?.shortCode}
              </span>
              . This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDelete}
              disabled={isPending}
            >
              {isPending ? "Deleting..." : "Delete link"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
