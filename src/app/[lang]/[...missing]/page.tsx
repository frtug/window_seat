import { notFound } from "next/navigation";

/** Any address without a page, so the message is in the right language. */
export default function Missing() {
  notFound();
}
