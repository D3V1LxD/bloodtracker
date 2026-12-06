"use client";

import { useState } from "react";
import type { BloodDonationData } from "@/lib/donor";

interface ContactPanelProps {
  donorName: string;
  bloodGroup: string;
  availabilityNote: string;
  contact: BloodDonationData["contact"];
}

export function ContactPanel({
  donorName,
  bloodGroup,
  availabilityNote,
  contact,
}: ContactPanelProps) {
  const [copied, setCopied] = useState(false);
  const [hospital, setHospital] = useState("");
  const [bags, setBags] = useState("1");
  const [neededBy, setNeededBy] = useState("Urgent (today)");

  async function handleCopyPhone() {
    try {
      await navigator.clipboard.writeText(contact.phoneDisplay);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  function handleWhatsAppSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = [
      `Hello ${donorName}, I am reaching out regarding a ${bloodGroup} blood donation request.`,
      hospital.trim() ? `Hospital or center: ${hospital.trim()}` : null,
      `Units needed: ${bags} bag${bags === "1" ? "" : "s"}`,
      `Timeline: ${neededBy}`,
    ].filter(Boolean);

    const text = encodeURIComponent(lines.join("\n"));
    window.open(
      `https://wa.me/${contact.whatsappNumber}?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <aside className="contact-panel" aria-labelledby="contact-heading">
      <div>
        <h2 id="contact-heading" className="section-heading">
          Contact for blood donation
        </h2>
        <p className="contact-lead">{availabilityNote}</p>
      </div>

      <div className="contact-actions no-print">
        <a href={`tel:${contact.phoneHref}`} className="btn btn-primary btn-full">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          Call {contact.phoneDisplay}
        </a>

        <div className="contact-inline-row">
          <button type="button" className="btn" onClick={handleCopyPhone}>
            {copied ? "Number copied" : "Copy number"}
          </button>
          <a
            href={`mailto:${contact.email}?subject=${encodeURIComponent(
              `${bloodGroup} Blood Donation Request`
            )}`}
            className="btn"
          >
            Send email
          </a>
        </div>
      </div>

      <div className="contact-details">
        <div className="contact-detail-row">
          <span className="contact-detail-label">Direct phone</span>
          <span className="contact-detail-value tabular">
            <a href={`tel:${contact.phoneHref}`}>{contact.phoneDisplay}</a>
          </span>
        </div>

        <div className="contact-detail-row">
          <span className="contact-detail-label">Email</span>
          <span className="contact-detail-value">
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </span>
        </div>

        <div className="contact-detail-row">
          <span className="contact-detail-label">Response window</span>
          <span className="contact-detail-value">{contact.emergencyHours}</span>
        </div>
      </div>

      <form className="request-form no-print" onSubmit={handleWhatsAppSubmit}>
        <h3 className="request-form-title">Send request on WhatsApp</h3>

        <div className="field-group">
          <label htmlFor="hospital-input" className="field-label">
            Hospital or blood bank
          </label>
          <input
            id="hospital-input"
            type="text"
            className="field-input"
            placeholder="e.g. Dhaka Medical College Hospital"
            value={hospital}
            onChange={(e) => setHospital(e.target.value)}
          />
        </div>

        <div className="field-row">
          <div className="field-group">
            <label htmlFor="bags-select" className="field-label">
              Units needed
            </label>
            <select
              id="bags-select"
              className="field-input"
              value={bags}
              onChange={(e) => setBags(e.target.value)}
            >
              <option value="1">1 bag</option>
              <option value="2">2 bags</option>
              <option value="3">3+ bags</option>
            </select>
          </div>

          <div className="field-group">
            <label htmlFor="timeline-select" className="field-label">
              When needed
            </label>
            <select
              id="timeline-select"
              className="field-input"
              value={neededBy}
              onChange={(e) => setNeededBy(e.target.value)}
            >
              <option value="Urgent (today)">Urgent (today)</option>
              <option value="Within 24 hours">Within 24 hours</option>
              <option value="Scheduled this week">Scheduled this week</option>
            </select>
          </div>
        </div>

        <button type="submit" className="btn btn-full">
          Open WhatsApp message
        </button>
      </form>
    </aside>
  );
}
