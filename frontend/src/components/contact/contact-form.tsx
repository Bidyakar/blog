"use client";

import React, { useState } from "react";
import { AsteriskIcon, CheckIcon, MailIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { siteConfig } from "@/data/site-config";
import { submitContact } from "@/lib/api";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim() || undefined,
        message: formData.message.trim(),
      });
      setSubmitted(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Submission failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full bg-[#F3F1EC] py-16 sm:py-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 mb-4">
            <AsteriskIcon className="text-[#141414]" size={16} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              CONTACT &amp; CORRESPONDENCE
            </span>
          </div>

          <h1 className="font-serif text-4xl sm:text-6xl font-normal text-[#141414] uppercase tracking-tight mb-6">
            Initiate Contact
          </h1>

          <p className="text-base sm:text-lg text-[#57534D] font-sans leading-relaxed">
            We welcome correspondence from scholars, sentinels, readers, and
            potential essay contributors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Contact Details Sidebar */}
          <div className="space-y-8 p-8 border border-[#D1CDC3] bg-[#EAE7E0] h-fit">
            <div className="space-y-2">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
                EDITORIAL DESK
              </span>
              <p className="text-xs text-[#57534D] leading-relaxed">
                BB Blogs Editorial Board
                <br />
                Metropolis High District
                <br />
                Sentinel Tower 04
              </p>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#D1CDC3]">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
                ELECTRONIC MAIL
              </span>
              <a
                href={`mailto:${siteConfig.contactEmail}`}
                className="font-mono text-xs text-[#141414] underline underline-offset-4 flex items-center gap-2"
              >
                <MailIcon size={14} />
                {siteConfig.contactEmail}
              </a>
            </div>

            <div className="space-y-2 pt-4 border-t border-[#D1CDC3]">
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#141414] font-semibold block">
                SUBMISSION PROTOCOL
              </span>
              <p className="text-xs text-[#57534D] leading-relaxed">
                Submissions should range between 1,200 and 3,500 words. Please
                include a 100-word synopsis and a brief bibliography.
              </p>
            </div>
          </div>

          {/* Form Container */}
          <div className="md:col-span-2 p-8 sm:p-12 border border-[#D1CDC3] bg-[#F3F1EC]">
            {submitted ? (
              <div className="py-16 text-center">
                <div className="w-12 h-12 border border-[#141414] bg-[#EAE7E0] inline-flex items-center justify-center mb-6">
                  <CheckIcon className="text-[#141414]" size={20} />
                </div>
                <h3 className="font-serif text-2xl text-[#141414] mb-3">
                  Message Dispatched
                </h3>
                <p className="text-sm text-[#57534D] max-w-sm mx-auto mb-6">
                  Thank you for reaching out. Our editorial sentinel will review
                  your inquiry within 48 hours.
                </p>
                <Button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                >
                  Send Another Message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {errorMessage && (
                  <div className="p-3 border border-[#A62626] bg-[#FDF2F2] font-mono text-xs text-[#A62626]">
                    {errorMessage}
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                      Full Name *
                    </label>
                    <Input
                      required
                      placeholder="Bruce Vance"
                      value={formData.name}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>

                  <div>
                    <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                      Email Address *
                    </label>
                    <Input
                      type="email"
                      required
                      placeholder="bruce@metropolis.org"
                      value={formData.email}
                      disabled={isSubmitting}
                      onChange={(e) =>
                        setFormData({ ...formData, email: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                    Inquiry Subject
                  </label>
                  <Input
                    placeholder="Article submission / Editorial dialogue"
                    value={formData.subject}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setFormData({ ...formData, subject: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs uppercase tracking-wider text-[#141414] mb-2 font-medium">
                    Message / Synopsis *
                  </label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Enter your thoughts, proposal, or inquiry here..."
                    value={formData.message}
                    disabled={isSubmitting}
                    onChange={(e) =>
                      setFormData({ ...formData, message: e.target.value })
                    }
                    className="w-full bg-[#EAE7E0] border border-[#D1CDC3] p-4 text-sm text-[#141414] placeholder-[#8C877D] font-sans focus:outline-none focus:border-[#141414] transition-colors"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="w-full cursor-pointer"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Transmitting..." : "Transmit Correspondence"}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
