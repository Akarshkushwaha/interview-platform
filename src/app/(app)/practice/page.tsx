import type { Metadata } from "next";
import { PracticeList } from "./PracticeList";

export const metadata: Metadata = { title: "Practice" };

export default function PracticePage() {
  return <PracticeList />;
}
