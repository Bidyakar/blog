"use client";

import React, { useState } from "react";
import { AsteriskIcon, CheckIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeNewsletter } from "@/lib/api";

export function HomeNewsletter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || isSubmitting) return;

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await subscribeNewsletter(email.trim());
      setSubscribed(true);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Subscription failed. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="w-full bg-[#EAE7E0] border-b border-[#D1CDC3] py-20 sm:py-28">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="border border-[#D1CDC3] bg-[#F3F1EC] p-8 sm:p-14">
          <div className="flex items-center justify-center gap-2 mb-4">
            <AsteriskIcon className="text-[#141414]" size={15} />
            <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#141414] font-medium">
              THE WEEKLY DISPATCH
            </span>
          </div>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-normal text-[#141414] mb-4">
            Direct To Your Terminal
          </h2>

          <p className="text-sm sm:text-base text-[#6E6A63] max-w-xl mx-auto mb-8 font-sans leading-relaxed">
            Essays delivered every Sunday morning. No sponsors, no algorithmic
            clutter—pure philosophical inquiry and sentinel reflections.
          </p>

          {subscribed ? (
            <div className="border border-[#141414] bg-[#EAE7E0] p-6 text-center">
              <div className="inline-flex items-center justify-center w-8 h-8 border border-[#141414] mb-3">
                <CheckIcon className="text-[#141414]" size={16} />
              </div>
              <p className="font-mono text-xs uppercase tracking-widest text-[#141414] font-bold">
                SUBSCRIPTION CONFIRMED
              </p>
              <p className="text-xs text-[#6E6A63] mt-1">
                You have been registered for the Sunday dispatch.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
            >
              <div className="flex-1">
                <Input
                  type="email"
                  required
                  placeholder="Enter your email address..."
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  className="bg-[#F3F1EC]"
                  disabled={isSubmitting}
                />
                {errorMessage && (
                  <p className="text-left font-mono text-[11px] text-[#A62626] mt-1.5">
                    {errorMessage}
                  </p>
                )}
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                className="shrink-0 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Transmitting..." : "Subscribe"}
              </Button>
            </form>
          )}

          <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-[#8C877D]">
            CONFIDENTIAL • ONE-CLICK UNSUBSCRIBE • ZERO TRACKERS
          </p>
        </div>
      </div>
    </section>
  );
}
