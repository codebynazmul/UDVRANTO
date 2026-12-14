"use client";

import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

import { DEFAULT_SCREENING_QUESTIONS } from "@/data/careers-seed";
import type {
  StoredDepartment,
  StoredJobPosition,
} from "@/lib/recruitment-store";

interface JobApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: StoredJobPosition | null;
  departments: StoredDepartment[];
  isGeneralTalentPool?: boolean;
  initialDepartmentSlug?: string;
}

interface SubmissionSuccessPayload {
  referenceId: string;
  appliedPositionTitle: string;
  isTalentPool: boolean;
  emailConfirmation?: {
    configured: boolean;
    delivered: boolean;
    reason?: string;
  };
}

export function JobApplicationModal({
  isOpen,
  onClose,
  job,
  departments,
  isGeneralTalentPool = false,
  initialDepartmentSlug,
}: JobApplicationModalProps) {
  const isTalentPoolMode =
    isGeneralTalentPool || !job || job.recruitmentStatus === "TALENT_POOL";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneWithCountryCode, setPhoneWithCountryCode] = useState("");
  const [cityCountry, setCityCountry] = useState("");
  const [education, setEducation] = useState("");

  const [preferredDepartmentSlug, setPreferredDepartmentSlug] = useState(
    job?.departmentSlug ||
      initialDepartmentSlug ||
      departments[0]?.slug ||
      "software-web-engineering"
  );
  const [areaOfExpertise, setAreaOfExpertise] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("1–2 Years");
  const [technicalSkills, setTechnicalSkills] = useState(
    job ? job.skillTags.join(", ") : ""
  );
  const [currentStatus, setCurrentStatus] = useState(
    "Full-Time Professional"
  );
  const [preferredEmployment, setPreferredEmployment] = useState(
    job?.employmentType || "Full-Time"
  );
  const [availability, setAvailability] = useState("Immediate (Within 1 week)");
  const [expectedCompensation, setExpectedCompensation] = useState("");

  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [projectLinks, setProjectLinks] = useState("");
  const [coverLetter, setCoverLetter] = useState("");
  const [weeklyHoursCommitment, setWeeklyHoursCommitment] = useState(
    "40+ hours / week (Full-Time)"
  );

  // Screening questions
  const [qWhyUdvranto, setQWhyUdvranto] = useState("");
  const [qProudProject, setQProudProject] = useState("");
  const [qStrongestTech, setQStrongestTech] = useState("");
  const [customAnswers, setCustomAnswers] = useState<Record<number, string>>(
    {}
  );

  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [dataProcessingConsent, setDataProcessingConsent] = useState(false);
  const [talentPoolConsent, setTalentPoolConsent] = useState(false);
  const [companyWebsiteTrap, setCompanyWebsiteTrap] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successData, setSuccessData] =
    useState<SubmissionSuccessPayload | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const targetKey = `${isOpen}-${job?.slug || "general"}-${
    initialDepartmentSlug || ""
  }`;
  const [lastTargetKey, setLastTargetKey] = useState(targetKey);

  if (targetKey !== lastTargetKey) {
    setLastTargetKey(targetKey);
    if (isOpen) {
      setErrorMsg(null);
      setSuccessData(null);
      setPreferredDepartmentSlug(
        job?.departmentSlug ||
          initialDepartmentSlug ||
          departments[0]?.slug ||
          "software-web-engineering"
      );
      if (job) {
        setTechnicalSkills(job.skillTags.join(", "));
        if (job.employmentType) {
          setPreferredEmployment(job.employmentType);
        }
      }
      setCustomAnswers({});
    }
  }

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0] || null;
    if (!file) {
      setResumeFile(null);
      return;
    }

    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".pdf") && !lower.endsWith(".docx")) {
      setErrorMsg(
        "Unsupported file format. Please upload your Resume / CV in PDF (.pdf) or Word (.docx) format."
      );
      e.target.value = "";
      setResumeFile(null);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg(
        "Resume file exceeds the 5 MB maximum size limit. Please compress or upload a smaller PDF/DOCX file."
      );
      e.target.value = "";
      setResumeFile(null);
      return;
    }

    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!resumeFile) {
      setErrorMsg("Please attach your Resume / CV (PDF or DOCX, max 5 MB).");
      return;
    }
    if (!dataProcessingConsent) {
      setErrorMsg(
        "Please confirm your consent to recruitment data processing before submitting."
      );
      return;
    }

    const screeningAnswersList: Array<{
      questionText: string;
      answerText: string;
    }> = [
      {
        questionText: DEFAULT_SCREENING_QUESTIONS[0].prompt,
        answerText: qWhyUdvranto.trim(),
      },
      {
        questionText: DEFAULT_SCREENING_QUESTIONS[1].prompt,
        answerText: qProudProject.trim(),
      },
      {
        questionText: DEFAULT_SCREENING_QUESTIONS[2].prompt,
        answerText: qStrongestTech.trim(),
      },
      {
        questionText: DEFAULT_SCREENING_QUESTIONS[3].prompt,
        answerText: weeklyHoursCommitment.trim(),
      },
    ];

    if (job?.customScreeningQuestions?.length) {
      job.customScreeningQuestions.forEach((questionText, idx) => {
        const ans = (customAnswers[idx] || "").trim();
        if (ans) {
          screeningAnswersList.push({
            questionText,
            answerText: ans,
          });
        }
      });
    }

    if (
      !qWhyUdvranto.trim() ||
      !qProudProject.trim() ||
      !qStrongestTech.trim()
    ) {
      setErrorMsg("Please complete all required screening questions.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append(
        "isTalentPoolGeneral",
        isGeneralTalentPool || !job ? "true" : "false"
      );
      if (job) {
        formData.append("jobSlug", job.slug);
      }
      formData.append("fullName", fullName.trim());
      formData.append("email", email.trim());
      formData.append("phoneWithCountryCode", phoneWithCountryCode.trim());
      formData.append("cityCountry", cityCountry.trim());
      formData.append("education", education.trim());
      formData.append("preferredDepartmentSlug", preferredDepartmentSlug);
      formData.append("areaOfExpertise", areaOfExpertise.trim());
      formData.append("experienceLevel", experienceLevel);
      formData.append("technicalSkills", technicalSkills.trim());
      formData.append("currentStatus", currentStatus);
      formData.append("preferredEmployment", preferredEmployment);
      formData.append("availability", availability);
      formData.append("expectedCompensation", expectedCompensation.trim());
      formData.append("githubUrl", githubUrl.trim());
      formData.append("linkedinUrl", linkedinUrl.trim());
      formData.append("portfolioUrl", portfolioUrl.trim());
      formData.append("projectLinks", projectLinks.trim());
      formData.append("coverLetter", coverLetter.trim());
      formData.append("weeklyHoursCommitment", weeklyHoursCommitment.trim());
      formData.append(
        "screeningAnswers",
        JSON.stringify(screeningAnswersList)
      );
      formData.append(
        "dataProcessingConsent",
        dataProcessingConsent ? "true" : "false"
      );
      formData.append(
        "talentPoolConsent",
        talentPoolConsent ? "true" : "false"
      );
      formData.append("companyWebsiteTrap", companyWebsiteTrap);
      formData.append("resume", resumeFile);

      const res = await fetch("/api/recruitment/apply", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(
          data.error || "Unable to submit your application. Please try again."
        );
      }

      setSuccessData({
        referenceId: data.referenceId,
        appliedPositionTitle: data.appliedPositionTitle,
        isTalentPool: Boolean(data.isTalentPool),
        emailConfirmation: data.emailConfirmation,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Network error while submitting your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copyReferenceId = async () => {
    if (!successData) return;
    try {
      await navigator.clipboard.writeText(successData.referenceId);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="recruitment-modal-title"
    >
      <div className="relative my-8 w-full max-w-3xl rounded-2xl border border-white/15 bg-[#0b0f19] text-slate-100 shadow-2xl overflow-hidden">
        {/* Header Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 bg-[#050810]/90 px-6 py-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-sky-400">
              <span>UDVRANTO STUDIO RECRUITMENT</span>
              <span className="text-slate-600">·</span>
              <span>
                {isGeneralTalentPool || !job
                  ? "GENERAL TALENT POOL"
                  : job.recruitmentStatus === "ACTIVELY_HIRING"
                    ? "ACTIVE VACANCY APPLICATION"
                    : "TALENT POOL APPLICATION"}
              </span>
            </div>
            <h2
              id="recruitment-modal-title"
              className="mt-1 text-xl font-bold text-white sm:text-2xl"
            >
              {isGeneralTalentPool || !job
                ? "Join the UDVRANTO Talent Pool"
                : `Apply for ${job.title}`}
            </h2>
            {job && (
              <p className="mt-1 text-xs text-slate-400">
                Department: <span className="text-slate-200">{job.departmentName}</span>
                {job.recruitmentStatus === "ACTIVELY_HIRING" &&
                  job.approvedVacancies > 0 && (
                    <span className="ml-2 text-emerald-400 tabular-nums">
                      ({job.approvedVacancies} Approved{" "}
                      {job.approvedVacancies === 1 ? "Vacancy" : "Vacancies"})
                    </span>
                  )}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:border-white/25 hover:text-white disabled:opacity-50"
            aria-label="Close application form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[78vh] overflow-y-auto px-6 py-6">
          {successData ? (
            <div className="space-y-6 py-4">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-400" />
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {successData.isTalentPool
                        ? "Talent Pool Profile Registered"
                        : "Job Application Submitted"}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-300">
                      Thank you for applying for{" "}
                      <strong className="text-white">
                        {successData.appliedPositionTitle}
                      </strong>{" "}
                      at UDVRANTO Studio. Your application and private resume
                      have been securely encrypted and logged into our
                      recruitment system.
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-sky-500/30 bg-[#050810] p-4 sm:flex-row sm:items-center">
                  <div>
                    <div className="text-xs uppercase tracking-wider text-slate-400">
                      Unique Application Reference ID
                    </div>
                    <div className="mt-1 font-mono text-lg font-bold tracking-wider text-sky-400 tabular-nums">
                      {successData.referenceId}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={copyReferenceId}
                    className="inline-flex items-center gap-2 rounded-lg border border-sky-500/30 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/20 whitespace-nowrap shrink-0"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    {copiedRef ? "Copied Reference ID" : "Copy Reference ID"}
                  </button>
                </div>
              </div>

              {successData.isTalentPool && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
                  <strong>Talent Pool Notice:</strong> Your application is stored
                  in the UDVRANTO Talent Pool. When an active vacancy is
                  approved for your role or department, our recruitment team and
                  department leads will review your profile. Joining the Talent
                  Pool expresses interest in future opportunities and does not
                  guarantee employment.
                </div>
              )}

              {successData.emailConfirmation && (
                <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-xs text-slate-400">
                  {successData.emailConfirmation.delivered ? (
                    <span>
                      A confirmation email with Reference ID{" "}
                      <strong className="text-slate-200">
                        {successData.referenceId}
                      </strong>{" "}
                      has been sent to <strong className="text-slate-200">{email}</strong>.
                    </span>
                  ) : (
                    <span>
                      Please save your Reference ID{" "}
                      <strong className="text-slate-200">
                        {successData.referenceId}
                      </strong>{" "}
                      for your records. Your submission is stored in the
                      UDVRANTO Recruitment Database.
                    </span>
                  )}
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-7">
              {/* Talent Pool Transparency Notice */}
              {isTalentPoolMode && (
                <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-4 text-xs leading-relaxed text-sky-200">
                  <strong>Talent Pool Submission:</strong>{" "}
                  {isGeneralTalentPool || !job
                    ? "You are submitting your profile to the UDVRANTO General Talent Pool."
                    : `${job.title} is currently accepting applications for our Talent Pool.`}{" "}
                  When an active vacancy is approved, our recruitment team will
                  evaluate matching profiles first. Joining the Talent Pool
                  expresses interest in future opportunities and does not
                  guarantee employment.
                </div>
              )}

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Honeypot field (hidden from real users) */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="companyWebsiteTrap">Company Website</label>
                <input
                  id="companyWebsiteTrap"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsiteTrap}
                  onChange={(e) => setCompanyWebsiteTrap(e.target.value)}
                />
              </div>

              {/* 1. Personal Information */}
              <section className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  1. Personal Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="app-fullName"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="app-fullName"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tanvir Rahman"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-email"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Email Address <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="app-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-phone"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Phone / WhatsApp (with Country Code){" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="app-phone"
                      type="tel"
                      required
                      value={phoneWithCountryCode}
                      onChange={(e) => setPhoneWithCountryCode(e.target.value)}
                      placeholder="+880 1700-000000"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-location"
                      className="block text-xs font-medium text-slate-300"
                    >
                      City &amp; Country <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="app-location"
                      type="text"
                      required
                      value={cityCountry}
                      onChange={(e) => setCityCountry(e.target.value)}
                      placeholder="e.g. Dhaka, Bangladesh"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="app-education"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Education / University / Institution (Optional)
                    </label>
                    <input
                      id="app-education"
                      type="text"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                      placeholder="e.g. B.Sc. in Computer Science & Engineering"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* 2. Professional Information */}
              <section className="space-y-4 border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  2. Professional Information
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="app-dept"
                      className="block text-xs font-medium text-slate-300"
                    >
                      {isGeneralTalentPool || !job
                        ? "Preferred Department *"
                        : "Department"}
                    </label>
                    <select
                      id="app-dept"
                      value={preferredDepartmentSlug}
                      onChange={(e) =>
                        setPreferredDepartmentSlug(e.target.value)
                      }
                      disabled={Boolean(job && !isGeneralTalentPool)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none disabled:opacity-70"
                    >
                      {departments.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {d.code} — {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {isGeneralTalentPool || !job ? (
                    <div>
                      <label
                        htmlFor="app-expertise"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Area of Expertise / Target Role{" "}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="app-expertise"
                        type="text"
                        required
                        value={areaOfExpertise}
                        onChange={(e) => setAreaOfExpertise(e.target.value)}
                        placeholder="e.g. Unity Game Dev / AI Agent Engineer"
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-medium text-slate-300">
                        Applied Position
                      </label>
                      <input
                        type="text"
                        value={job.title}
                        disabled
                        className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810]/60 px-3.5 py-2.5 text-sm text-slate-300 opacity-80"
                      />
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="app-exp"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Years of Experience{" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="app-exp"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Student / Entry-Level (0–1 Year)">
                        Student / Entry-Level (0–1 Year)
                      </option>
                      <option value="1–2 Years">1–2 Years</option>
                      <option value="2–4 Years">2–4 Years</option>
                      <option value="4–6 Years">4–6 Years</option>
                      <option value="6+ Years">6+ Years</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="app-status"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Current Employment or Student Status{" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="app-status"
                      value={currentStatus}
                      onChange={(e) => setCurrentStatus(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Full-Time Professional">
                        Full-Time Professional
                      </option>
                      <option value="Freelance / Independent Contractor">
                        Freelance / Independent Contractor
                      </option>
                      <option value="University Student / Final Year">
                        University Student / Final Year
                      </option>
                      <option value="Recent Graduate">Recent Graduate</option>
                      <option value="Actively Seeking New Role">
                        Actively Seeking New Role
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="app-employment-type"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Preferred Employment Type{" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="app-employment-type"
                      value={preferredEmployment}
                      onChange={(e) => setPreferredEmployment(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Full-Time">Full-Time</option>
                      <option value="Part-Time">Part-Time</option>
                      <option value="Internship">Internship</option>
                      <option value="Contract / Project-Based">
                        Contract / Project-Based
                      </option>
                      <option value="Remote">Remote</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="app-availability"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Availability / Notice Period{" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <select
                      id="app-availability"
                      value={availability}
                      onChange={(e) => setAvailability(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                    >
                      <option value="Immediate (Within 1 week)">
                        Immediate (Within 1 week)
                      </option>
                      <option value="2 Weeks Notice">2 Weeks Notice</option>
                      <option value="1 Month Notice">1 Month Notice</option>
                      <option value="Flexible / Part-Time Start">
                        Flexible / Part-Time Start
                      </option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="app-skills"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Core Technical Skills, Tools &amp; Programming Languages{" "}
                      <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="app-skills"
                      type="text"
                      required
                      value={technicalSkills}
                      onChange={(e) => setTechnicalSkills(e.target.value)}
                      placeholder="e.g. Kotlin, Jetpack Compose, TypeScript, Next.js, Unity, C#, Python"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="app-comp"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Expected Monthly Compensation / Rate (Optional)
                    </label>
                    <input
                      id="app-comp"
                      type="text"
                      value={expectedCompensation}
                      onChange={(e) => setExpectedCompensation(e.target.value)}
                      placeholder="Optional — specify currency and expectation if applicable"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* 3. Portfolio & Documents */}
              <section className="space-y-4 border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  3. Portfolio &amp; Resume Document
                </h3>

                <div>
                  <label className="block text-xs font-medium text-slate-300">
                    Resume / CV Upload (PDF or DOCX, max 5 MB){" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <label
                    htmlFor="app-resume-upload"
                    className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-sky-500/35 bg-[#050810] px-4 py-5 text-center transition hover:border-sky-400 hover:bg-sky-500/5"
                  >
                    {resumeFile ? (
                      <div className="flex items-center gap-3 text-sm text-emerald-300">
                        <FileText className="h-5 w-5 text-emerald-400" />
                        <span className="font-medium">{resumeFile.name}</span>
                        <span className="text-xs text-slate-400 tabular-nums">
                          ({(resumeFile.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <Upload className="mx-auto h-6 w-6 text-sky-400" />
                        <div className="text-sm font-medium text-slate-200">
                          Click to select your Resume / CV
                        </div>
                        <div className="text-xs text-slate-400">
                          Accepted formats: .pdf or .docx · Maximum file size: 5 MB · Stored in private encrypted HR storage
                        </div>
                      </div>
                    )}
                    <input
                      id="app-resume-upload"
                      type="file"
                      accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="app-github"
                      className="block text-xs font-medium text-slate-300"
                    >
                      GitHub Profile URL
                    </label>
                    <input
                      id="app-github"
                      type="text"
                      value={githubUrl}
                      onChange={(e) => setGithubUrl(e.target.value)}
                      placeholder="https://github.com/username"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-linkedin"
                      className="block text-xs font-medium text-slate-300"
                    >
                      LinkedIn Profile URL
                    </label>
                    <input
                      id="app-linkedin"
                      type="text"
                      value={linkedinUrl}
                      onChange={(e) => setLinkedinUrl(e.target.value)}
                      placeholder="https://linkedin.com/in/username"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-portfolio"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Portfolio / Personal Website URL
                    </label>
                    <input
                      id="app-portfolio"
                      type="text"
                      value={portfolioUrl}
                      onChange={(e) => setPortfolioUrl(e.target.value)}
                      placeholder="https://yourportfolio.com"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="app-project-links"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Behance / Dribbble / Itch.io / Play Store Links (Optional)
                    </label>
                    <input
                      id="app-project-links"
                      type="text"
                      value={projectLinks}
                      onChange={(e) => setProjectLinks(e.target.value)}
                      placeholder="Links to live apps, games, or design showcases"
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                </div>
              </section>

              {/* 4. Screening Questions & Cover Letter */}
              <section className="space-y-4 border-t border-white/10 pt-6">
                <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  4. Screening Questions &amp; Cover Letter
                </h3>

                <div>
                  <label
                    htmlFor="app-q1"
                    className="block text-xs font-medium text-slate-300"
                  >
                    1. {DEFAULT_SCREENING_QUESTIONS[0].prompt}{" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="app-q1"
                    rows={2}
                    required
                    value={qWhyUdvranto}
                    onChange={(e) => setQWhyUdvranto(e.target.value)}
                    placeholder="Share what excites you about UDVRANTO Studio's products, engineering culture, or mission..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-q2"
                    className="block text-xs font-medium text-slate-300"
                  >
                    2. {DEFAULT_SCREENING_QUESTIONS[1].prompt}{" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="app-q2"
                    rows={3}
                    required
                    value={qProudProject}
                    onChange={(e) => setQProudProject(e.target.value)}
                    placeholder="Describe the problem, your technical or creative approach, and the outcome..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-q3"
                    className="block text-xs font-medium text-slate-300"
                  >
                    3. {DEFAULT_SCREENING_QUESTIONS[2].prompt}{" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="app-q3"
                    rows={2}
                    required
                    value={qStrongestTech}
                    onChange={(e) => setQStrongestTech(e.target.value)}
                    placeholder="List the languages, engines, frameworks, or workflows where you deliver your strongest work..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="app-q4"
                    className="block text-xs font-medium text-slate-300"
                  >
                    4. {DEFAULT_SCREENING_QUESTIONS[3].prompt}{" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <select
                    id="app-q4"
                    value={weeklyHoursCommitment}
                    onChange={(e) => setWeeklyHoursCommitment(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white focus:border-sky-400 focus:outline-none"
                  >
                    <option value="40+ hours / week (Full-Time)">
                      40+ hours / week (Full-Time)
                    </option>
                    <option value="25–35 hours / week">
                      25–35 hours / week
                    </option>
                    <option value="15–25 hours / week (Part-Time / Internship)">
                      15–25 hours / week (Part-Time / Internship)
                    </option>
                    <option value="Flexible / Milestone-Based">
                      Flexible / Milestone-Based
                    </option>
                  </select>
                </div>

                {job?.customScreeningQuestions?.map((questionText, idx) => (
                  <div key={idx}>
                    <label className="block text-xs font-medium text-slate-300">
                      {idx + 5}. {questionText}
                    </label>
                    <textarea
                      rows={2}
                      value={customAnswers[idx] || ""}
                      onChange={(e) =>
                        setCustomAnswers((prev) => ({
                          ...prev,
                          [idx]: e.target.value,
                        }))
                      }
                      placeholder="Your response..."
                      className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                    />
                  </div>
                ))}

                <div>
                  <label
                    htmlFor="app-cover-letter"
                    className="block text-xs font-medium text-slate-300"
                  >
                    Cover Letter or Statement of Interest{" "}
                    <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="app-cover-letter"
                    rows={3}
                    required
                    value={coverLetter}
                    onChange={(e) => setCoverLetter(e.target.value)}
                    placeholder="Provide a brief statement of interest, key achievements, or context for our review team..."
                    className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#050810] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </section>

              {/* 5. Privacy & Consent */}
              <section className="space-y-3 rounded-xl border border-white/10 bg-[#050810]/70 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-sky-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Applicant Privacy &amp; Data Protection</span>
                </div>

                <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={dataProcessingConsent}
                    onChange={(e) =>
                      setDataProcessingConsent(e.target.checked)
                    }
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#050810] text-sky-500 focus:ring-sky-500"
                  />
                  <span>
                    I consent to UDVRANTO Studio processing my personal,
                    professional, and resume information strictly for
                    recruitment evaluation in accordance with the{" "}
                    <a
                      href="https://privacy.udvranto.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-sky-400 underline hover:text-sky-300"
                    >
                      UDVRANTO Privacy Portal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                    . <span className="text-rose-400">*</span>
                  </span>
                </label>

                <label className="flex items-start gap-3 text-xs leading-relaxed text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    required={isTalentPoolMode}
                    checked={talentPoolConsent}
                    onChange={(e) => setTalentPoolConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#050810] text-sky-500 focus:ring-sky-500"
                  />
                  <span>
                    I consent to UDVRANTO Studio retaining my application in the
                    Talent Pool for up to 12 months so I can be considered when
                    future matching positions open.
                  </span>
                </label>
              </section>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a3ff] to-[#0047ff] px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95 disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting Application...
                    </>
                  ) : isTalentPoolMode ? (
                    "Submit to Talent Pool"
                  ) : (
                    "Submit Application"
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
