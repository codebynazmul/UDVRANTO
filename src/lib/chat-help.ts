import { SERVICES, SITE } from "./site-data";

const serviceTopics = [
  ["web", /\b(web(?:site)?s?|next\.?js|react)\b/i],
  ["mobile", /\b(mobile|android|ios|flutter)\b/i],
  ["ai", /\b(ai|machine learning|llm|automation|chatbots?)\b/i],
  ["cloud", /\b(cloud|aws|devops|infrastructure)\b/i],
  ["design", /\b(design|figma|ux|ui)\b/i],
  ["qa", /\b(qa|testing|security|monitoring)\b/i],
] as const;

export function getBasicChatReply(question: string): string {
  const introduction = "Live AI is temporarily unavailable. Here’s some quick help from UDVRANTO.\n\n";
  if (/\b(price|pricing|cost|quote|budget|timeline|contact|email|hire you)\b/i.test(question)) {
    return `${introduction}For a quote or project inquiry, email ${SITE.email} or use the contact form on our home page.`;
  }
  if (/\b(careers?|jobs?|hiring|vacanc(?:y|ies)|talent pool|résumé|resume)\b/i.test(question)) {
    return `${introduction}Visit Careers in the site menu to see current vacancies and Talent Pool opportunities.`;
  }
  const selected = serviceTopics.filter(([, topic]) => topic.test(question)).map(([id]) => id);
  const services = SERVICES.filter(({ id }) => selected.some((match) => match === id));
  if (services.length) {
    return introduction + services.map(({ title, summary }) => `${title}: ${summary}`).join("\n\n");
  }
  return `${introduction}Our services include ${SERVICES.map(({ title }) => title).join("; ")}. For other questions, email ${SITE.email}.`;
}
