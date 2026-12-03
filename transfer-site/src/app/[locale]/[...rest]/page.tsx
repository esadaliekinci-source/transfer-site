import { notFound } from "next/navigation";

/** Catches every unknown URL so the styled 404 page (with header and footer) is shown. */
export default function CatchAll() {
  notFound();
}
