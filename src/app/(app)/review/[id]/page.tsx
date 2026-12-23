import type { Metadata } from "next";
import { Review } from "./Review";

export const metadata: Metadata = { title: "Review" };

export default async function ReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Review streamCallId={id} />;
}
