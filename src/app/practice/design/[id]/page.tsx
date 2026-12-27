import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountProvider } from "@/components/providers/AccountProvider";
import { DESIGN_PROMPTS } from "@/constants";
import { DesignSolve } from "./DesignSolve";

type Props = { params: Promise<{ id: string }> };

const find = async ({ params }: Props) => {
  const { id } = await params;
  return DESIGN_PROMPTS.find((p) => p.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.title ?? "Practice" };
}

export default async function DesignSolvePage(props: Props) {
  const prompt = await find(props);
  if (!prompt) notFound();
  return (
    <AccountProvider>
      <DesignSolve promptId={prompt.id} />
    </AccountProvider>
  );
}
