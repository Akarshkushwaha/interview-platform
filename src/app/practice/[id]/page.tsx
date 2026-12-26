import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AccountProvider } from "@/components/providers/AccountProvider";
import { CODING_QUESTIONS } from "@/constants";
import { Solve } from "./Solve";

type Props = { params: Promise<{ id: string }> };

const find = async ({ params }: Props) => {
  const { id } = await params;
  return CODING_QUESTIONS.find((q) => q.id === id);
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await find(props))?.title ?? "Practice" };
}

export default async function SolvePage(props: Props) {
  const question = await find(props);
  if (!question) notFound();
  return (
    <AccountProvider>
      <Solve questionId={question.id} />
    </AccountProvider>
  );
}
