"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Send,
  X,
} from "lucide-react";
import { PROJECT_INFO } from "@/data/residences";

interface ContactModalProps {
  isOpen: boolean;
  initialResidence?: string;
  onClose: () => void;
}

interface SubmissionSuccess {
  referenceId: string;
  message: string;
  confirmationSent: boolean;
}

export function ContactModal({
  isOpen,
  initialResidence,
  onClose,
}: ContactModalProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [residence, setResidence] = useState(initialResidence || "");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<SubmissionSuccess | null>(null);

  useEffect(() => {
    if (isOpen) {
      setResidence(initialResidence || "");
      setError(null);
      setSuccess(null);
      setPreferredDate((prev) => {
        if (prev) return prev;
        const nextWeek = new Date(Date.now() + 3 * 86400000);
        return nextWeek.toISOString().split("T")[0];
      });
      if (initialResidence) {
        setMessage(
          (prev) =>
            prev ||
            `I would like to arrange a private viewing and receive availability details for ${initialResidence}.`
        );
      }
    }
  }, [isOpen, initialResidence]);

  if (!isOpen) return null;

  const today = new Date().toISOString().split("T")[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const apiBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000"
    ).replace(/\/$/, "");

    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          preferredDate,
          message: message.trim(),
          residence: residence.trim() || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error ||
            "Could not submit your viewing request. Please check your details and try again."
        );
      }

      setSuccess({
        referenceId: data.referenceId,
        message: data.message,
        confirmationSent: Boolean(data.confirmationSent),
      });
      setName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach the concierge server. Please ensure the backend is running."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Book a Private Viewing"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#101319] shadow-2xl md:flex-row">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close contact dialog"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#0b0d11]/85 text-[#f4efe6] transition hover:border-[#c8a46b] hover:text-[#c8a46b] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left Info Column */}
        <div className="flex flex-col justify-between border-b border-white/10 bg-[#0b0e14] p-6 sm:p-8 md:w-[320px] md:border-b-0 md:border-r">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#c8a46b]">
              Private Sales Gallery
            </p>
            <h2 className="font-serif-display mt-2 text-3xl font-medium text-[#f4efe6]">
              Book a Private Viewing
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#9da3ae]">
              Schedule an exclusive appointment at our harborfront gallery for a
              guided scale-model tour, material palette walkthrough, and
              tailored residence consultation.
            </p>
          </div>

          <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-xs text-[#d6d0c4]">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#c8a46b]" />
              <div>
                <p className="font-medium text-[#f4efe6]">
                  {PROJECT_INFO.location}
                </p>
                <p className="text-[#9da3ae]">Daily · 10:00 AM – 7:00 PM</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#c8a46b]" />
              <span>+1 (212) 555-0194</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#c8a46b]" />
              <span>concierge@aureliaresidences.com</span>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {success ? (
            <div className="flex h-full flex-col items-center justify-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <p className="mt-4 text-[11px] uppercase tracking-[0.25em] text-[#c8a46b]">
                Request Confirmed · {success.referenceId}
              </p>
              <h3 className="font-serif-display mt-2 text-2xl text-[#f4efe6]">
                Thank You for Your Inquiry
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#b9b2a7]">
                {success.message}
              </p>
              {success.confirmationSent && (
                <p className="mt-3 rounded-full border border-[#c8a46b]/30 bg-[#c8a46b]/10 px-4 py-1.5 text-xs text-[#e6c994]">
                  An automatic confirmation email has been sent to your inbox.
                </p>
              )}
              <button
                type="button"
                onClick={onClose}
                className="mt-7 rounded-xl bg-[#c8a46b] px-6 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#0b0d11] transition hover:bg-[#d9b87e] cursor-pointer"
              >
                Return to Residences
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-red-400/35 bg-red-500/10 p-3.5 text-xs text-red-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="viewing-name"
                    className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                  >
                    Full Name *
                  </label>
                  <input
                    id="viewing-name"
                    type="text"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-white/25 focus:border-[#c8a46b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="viewing-email"
                    className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                  >
                    Email Address *
                  </label>
                  <input
                    id="viewing-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="elena@example.com"
                    className="w-full rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-white/25 focus:border-[#c8a46b] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="viewing-phone"
                    className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="viewing-phone"
                    type="tel"
                    required
                    minLength={6}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 234-5678"
                    className="w-full rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-white/25 focus:border-[#c8a46b] focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="viewing-date"
                    className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                  >
                    Preferred Date *
                  </label>
                  <div className="relative">
                    <input
                      id="viewing-date"
                      type="date"
                      required
                      min={today}
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] focus:border-[#c8a46b] focus:outline-none [color-scheme:dark]"
                    />
                    <Calendar className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-[#c8a46b]/70" />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="viewing-residence"
                  className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                >
                  Residence of Interest (Optional)
                </label>
                <input
                  id="viewing-residence"
                  type="text"
                  value={residence}
                  onChange={(e) => setResidence(e.target.value)}
                  placeholder="e.g. North Tower · Level 10 · Residence 10A"
                  className="w-full rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-white/25 focus:border-[#c8a46b] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="viewing-message"
                  className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#9da3ae]"
                >
                  Message *
                </label>
                <textarea
                  id="viewing-message"
                  required
                  minLength={3}
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred residence size, floor elevation, or questions for our private sales advisor..."
                  className="w-full resize-none rounded-xl border border-white/12 bg-[#0b0e14] px-3.5 py-2.5 text-sm text-[#f4efe6] placeholder:text-white/25 focus:border-[#c8a46b] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c8a46b] px-5 py-3 text-sm font-semibold text-[#0b0d11] transition hover:bg-[#d9b87e] disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Dispatching Inquiry...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Request Private Viewing
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
