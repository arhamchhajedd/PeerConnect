import { redirect } from "next/navigation";

export default async function SwapChatRedirectPage({
  params,
}: PageProps<"/swaps/[id]">) {
  const { id } = await params;
  redirect(`/messages?swap=${encodeURIComponent(id)}`);
}
