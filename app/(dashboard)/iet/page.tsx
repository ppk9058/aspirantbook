import type { Metadata } from "next";
import IetClient from "@/components/iet/IetClient";

export const metadata: Metadata = {
  title: "Elimination Techniques (IET) | AspirantBook",
  description:
    "Eliminate incorrect UPSC Prelims MCQ options using Intelligent Elimination Technique (IET) guidelines.",
};

export default function IetPage() {
  return <IetClient />;
}
