import { BlogEditorView } from "@/components/admin/BlogEditorView";

export default async function AdminEditBlogPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BlogEditorView blogId={Number(id)} />;
}
