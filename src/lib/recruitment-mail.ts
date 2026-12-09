import { Resend } from "resend";

export interface EmailNotificationResult {
  configured: boolean;
  delivered: boolean;
  reason?: string;
}

function getResendClient(): Resend | null {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function getSenderAddress(): string | null {
  const from = (
    process.env.RECRUITMENT_FROM_EMAIL ||
    process.env.CONTACT_FROM ||
    ""
  ).trim();
  return from || null;
}

function getHrNotificationInbox(): string | null {
  const inbox = (
    process.env.RECRUITMENT_HR_INBOX ||
    process.env.CONTACT_INBOX ||
    ""
  ).trim();
  return inbox || null;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildBrandEmailHtml(params: {
  heading: string;
  bodyParagraphs: string[];
  referenceId?: string;
}): string {
  const paragraphsHtml = params.bodyParagraphs
    .map(
      (p) =>
        `<p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;color:#cbd5e1;">${escapeHtml(
          p
        )}</p>`
    )
    .join("");

  const refBlock = params.referenceId
    ? `<div style="margin:20px 0;padding:14px 18px;border-radius:10px;background:#0f172a;border:1px solid rgba(56,189,248,0.3);font-family:monospace;font-size:14px;color:#38bdf8;">
         Application Reference ID: <strong>${escapeHtml(params.referenceId)}</strong>
       </div>`
    : "";

  return `<!DOCTYPE html>
<html lang="en">
  <body style="margin:0;padding:24px;background:#050810;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#f8fafc;">
    <div style="max-width:580px;margin:0 auto;padding:32px;border-radius:16px;background:#0b0f19;border:1px solid rgba(255,255,255,0.1);">
      <div style="margin-bottom:20px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#38bdf8;font-weight:600;">
        UDVRANTO STUDIO · CAREERS &amp; RECRUITMENT
      </div>
      <h1 style="margin:0 0 18px 0;font-size:22px;line-height:1.3;color:#ffffff;">
        ${escapeHtml(params.heading)}
      </h1>
      ${refBlock}
      ${paragraphsHtml}
      <div style="margin-top:28px;padding-top:18px;border-top:1px solid rgba(255,255,255,0.08);font-size:12px;color:#64748b;">
        UDVRANTO Studio — Crazy enough to build the impossible · https://www.udvranto.com/careers
      </div>
    </div>
  </body>
</html>`;
}

export async function sendCandidateConfirmationEmail(params: {
  candidateName: string;
  candidateEmail: string;
  positionTitle: string;
  referenceId: string;
  isTalentPool: boolean;
}): Promise<EmailNotificationResult> {
  const resend = getResendClient();
  const from = getSenderAddress();

  if (!resend || !from) {
    return {
      configured: false,
      delivered: false,
      reason:
        "Email service is not configured (set RESEND_API_KEY and RECRUITMENT_FROM_EMAIL in environment variables).",
    };
  }

  const subject = params.isTalentPool
    ? `UDVRANTO Talent Pool Registration Confirmed (${params.referenceId})`
    : `Application Received: ${params.positionTitle} — UDVRANTO Studio (${params.referenceId})`;

  const paragraphs = params.isTalentPool
    ? [
        `Hello ${params.candidateName},`,
        `Thank you for registering your interest in the UDVRANTO Studio Talent Pool for ${params.positionTitle}.`,
        `Your application has been securely logged under Reference ID ${params.referenceId}. When a matching vacancy is approved in your department, our recruitment team will review your profile.`,
        `Please note that joining the Talent Pool expresses interest in future opportunities and does not guarantee employment.`,
      ]
    : [
        `Hello ${params.candidateName},`,
        `Thank you for applying for the ${params.positionTitle} position at UDVRANTO Studio.`,
        `Your application and resume have been securely received and assigned Reference ID ${params.referenceId}. Our recruitment team will review your submission during HR Screening and contact you if you are shortlisted for the next stage.`,
      ];

  try {
    const { error } = await resend.emails.send({
      from,
      to: params.candidateEmail,
      subject,
      text: paragraphs.join("\n\n"),
      html: buildBrandEmailHtml({
        heading: params.isTalentPool
          ? "Talent Pool Submission Received"
          : `Application Received — ${params.positionTitle}`,
        bodyParagraphs: paragraphs,
        referenceId: params.referenceId,
      }),
    });

    if (error) {
      return {
        configured: true,
        delivered: false,
        reason: error.message || "Email provider returned an error.",
      };
    }

    return { configured: true, delivered: true };
  } catch (err) {
    return {
      configured: true,
      delivered: false,
      reason: err instanceof Error ? err.message : "Failed to send confirmation email.",
    };
  }
}

export async function sendHrNewApplicationNotification(params: {
  candidateName: string;
  positionTitle: string;
  departmentName: string;
  referenceId: string;
  isTalentPool: boolean;
}): Promise<EmailNotificationResult> {
  const resend = getResendClient();
  const from = getSenderAddress();
  const hrInbox = getHrNotificationInbox();

  // Optional private Slack webhook notification (strictly validated to hooks.slack.com, no PII/resumes sent)
  await notifyPrivateSlackChannel({
    positionTitle: params.positionTitle,
    departmentName: params.departmentName,
    referenceId: params.referenceId,
    isTalentPool: params.isTalentPool,
  });

  if (!resend || !from || !hrInbox) {
    return {
      configured: false,
      delivered: false,
      reason:
        "HR email notification skipped (RESEND_API_KEY, RECRUITMENT_FROM_EMAIL, or RECRUITMENT_HR_INBOX not set).",
    };
  }

  try {
    const subject = `[Recruitment] New ${
      params.isTalentPool ? "Talent Pool" : "Job"
    } Application: ${params.positionTitle} (${params.referenceId})`;

    const paragraphs = [
      `A new ${params.isTalentPool ? "Talent Pool" : "active vacancy"} application has been submitted on the UDVRANTO Careers Portal.`,
      `Position: ${params.positionTitle}`,
      `Department: ${params.departmentName}`,
      `Candidate Name: ${params.candidateName}`,
      `Review the full candidate profile and private resume in the Recruitment Administration Dashboard (/admin/recruitment).`,
    ];

    const { error } = await resend.emails.send({
      from,
      to: hrInbox,
      subject,
      text: paragraphs.join("\n\n"),
      html: buildBrandEmailHtml({
        heading: "New Recruitment Application Logged",
        bodyParagraphs: paragraphs,
        referenceId: params.referenceId,
      }),
    });

    if (error) {
      return { configured: true, delivered: false, reason: error.message };
    }
    return { configured: true, delivered: true };
  } catch (err) {
    return {
      configured: true,
      delivered: false,
      reason: err instanceof Error ? err.message : "Failed to notify HR inbox.",
    };
  }
}

export async function sendCandidateStageNotificationEmail(params: {
  candidateName: string;
  candidateEmail: string;
  positionTitle: string;
  referenceId: string;
  notificationType: "STATUS_UPDATE" | "INTERVIEW_INVITATION" | "OFFER_NOTIFICATION";
  newStatusLabel: string;
  customMessage?: string;
  interviewDetails?: {
    stageLabel: string;
    scheduledAtIso: string;
    durationMinutes: number;
    meetingLink?: string | null;
    interviewerName: string;
  };
}): Promise<EmailNotificationResult> {
  const resend = getResendClient();
  const from = getSenderAddress();

  if (!resend || !from) {
    return {
      configured: false,
      delivered: false,
      reason:
        "Email delivery is not configured (set RESEND_API_KEY and RECRUITMENT_FROM_EMAIL in environment variables).",
    };
  }

  let subject = `Application Update: ${params.positionTitle} (${params.referenceId})`;
  let heading = `Update on Your Application — ${params.positionTitle}`;
  const paragraphs: string[] = [`Hello ${params.candidateName},`];

  if (params.notificationType === "INTERVIEW_INVITATION" && params.interviewDetails) {
    subject = `Interview Invitation: ${params.positionTitle} — UDVRANTO Studio (${params.referenceId})`;
    heading = `Interview Invitation — ${params.positionTitle}`;
    const formattedDate = new Date(
      params.interviewDetails.scheduledAtIso
    ).toUTCString();
    paragraphs.push(
      `You have been invited to an interview for the ${params.positionTitle} role at UDVRANTO Studio.`,
      `Stage: ${params.interviewDetails.stageLabel}`,
      `Scheduled Time (UTC): ${formattedDate} (${params.interviewDetails.durationMinutes} minutes)`,
      `Interviewer: ${params.interviewDetails.interviewerName}`
    );
    if (params.interviewDetails.meetingLink) {
      paragraphs.push(`Meeting Link: ${params.interviewDetails.meetingLink}`);
    }
  } else if (params.notificationType === "OFFER_NOTIFICATION") {
    subject = `Offer Extended: ${params.positionTitle} — UDVRANTO Studio (${params.referenceId})`;
    heading = `Congratulations — Offer Extended for ${params.positionTitle}`;
    paragraphs.push(
      `We are pleased to inform you that your application for ${params.positionTitle} at UDVRANTO Studio has advanced to Offer Extended.`
    );
  } else {
    paragraphs.push(
      `Your application status for ${params.positionTitle} has been updated to: ${params.newStatusLabel}.`
    );
  }

  if (params.customMessage && params.customMessage.trim()) {
    paragraphs.push(params.customMessage.trim());
  }

  try {
    const { error } = await resend.emails.send({
      from,
      to: params.candidateEmail,
      subject,
      text: paragraphs.join("\n\n"),
      html: buildBrandEmailHtml({
        heading,
        bodyParagraphs: paragraphs,
        referenceId: params.referenceId,
      }),
    });

    if (error) {
      return { configured: true, delivered: false, reason: error.message };
    }
    return { configured: true, delivered: true };
  } catch (err) {
    return {
      configured: true,
      delivered: false,
      reason: err instanceof Error ? err.message : "Failed to deliver email.",
    };
  }
}

async function notifyPrivateSlackChannel(params: {
  positionTitle: string;
  departmentName: string;
  referenceId: string;
  isTalentPool: boolean;
}): Promise<void> {
  const rawWebhook = (process.env.RECRUITMENT_SLACK_WEBHOOK_URL || "").trim();
  if (!rawWebhook) return;

  try {
    const parsed = new URL(rawWebhook);
    // Strict allowlist check to prevent SSRF
    if (
      parsed.protocol !== "https:" ||
      parsed.hostname !== "hooks.slack.com"
    ) {
      return;
    }

    await fetch(parsed.toString(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text: `*[UDVRANTO Recruitment]* New ${
          params.isTalentPool ? "Talent Pool" : "Vacancy"
        } application logged.\n• *Reference*: \`${params.referenceId}\`\n• *Role*: ${
          params.positionTitle
        }\n• *Department*: ${
          params.departmentName
        }\n_(Log in to /admin/recruitment to review candidate details — no personal data or CVs are posted to Slack.)_`,
      }),
    });
  } catch {
    // Non-blocking notification
  }
}
