import { redirect } from "next/navigation";

export default async function SwapChatRedirectPage({
  params,
}: PageProps<"/swaps/[id]">): Promise<never> {
  const { id } = await params;
  redirect(`/messages?swap=${encodeURIComponent(id)}`);
}
