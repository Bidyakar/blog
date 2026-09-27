import { Metadata } from "next";
import { ContactForm } from "@/components/contact/contact-form";

export const metadata: Metadata = {
  title: "Contact — BB Blogs",
  description:
    "Direct inquiries, editorial submissions, and correspondence for BB Blogs.",
};

export default function ContactPage() {
  return <ContactForm />;
}
