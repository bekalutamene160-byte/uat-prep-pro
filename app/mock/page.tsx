import { redirect } from "next/navigation";
import { getEmail } from "@/lib/session";
import MockExam from "./MockExam";

export const metadata = { title: "Mock exam | UAT Prep Pro" };

export default async function MockPage({ searchParams }: { searchParams: Promise<{ track?: string }> }) {
  if (!(await getEmail())) redirect("/login");
  const track = (await searchParams).track?.toUpperCase() === "AASTU" ? "AASTU" : "AAU";
  return <MockExam key={track} track={track} />;
}
