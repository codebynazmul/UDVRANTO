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

const greeting = /^(h+i+|he+y+|hel+o+|hlw|hola|greetings|good (morning|afternoon|evening)|(as+ala+mu? ?(o|u|wa)? ?ala?i?kum|salam)|হাই|হ্যালো|হেলো|সালাম|আসসালামু আলাইকুম)( (there|all|everyone|team|udvranto|bot|dear|sir|bro))?(?= |$)/u;

const instantReplies: [RegExp, string][] = [
  [/^(how are you( doing)?( today)?|how r u|how s it going|what s up|whats up|sup)$/,
    "I’m doing great, thanks for asking! How can I help you with your project today?"],
  [/^(thanks?|thank you|thank u|thx|ty|ধন্যবাদ)( (so|very) much| a lot)?$/u,
    "You’re welcome! Is there anything else you’d like to know?"],
  [/^(good ?bye|bye( bye)?|see you|see ya|good night)$/,
    `Goodbye! If you need us later, email ${SITE.email}.`],
  [/^(who are you|what are you|are you (a )?(bot|human|ai|real)|what can you do|what is udvranto|who is udvranto|(tell me )?about udvranto)$/,
    `I’m the AI assistant for UDVRANTO, a product-engineering studio in Dhaka, Bangladesh. Ask me about our services: ${SERVICES.map(({ title }) => title).join("; ")}.`],
  [/^((what are )?your services|services|what services do you (offer|provide|have)|what do you (do|offer)|what does udvranto do)$/,
    `We offer:\n${SERVICES.map(({ title }) => `• ${title}`).join("\n")}\n\nWhich one are you interested in?`],
  [/^(contact|contact (us|info|details)|how (can|do) i contact (you|udvranto)|what is your email|your email|email)$/,
    `Email ${SITE.email} or use the contact form on our home page.`],
  [/^((is there|do you have|can i (get|have)|what is|give me) )?(any |a |an |your |the )?(phone|mobile|contact|whatsapp)( number)?$/,
    `The best way to reach us is by email at ${SITE.email} or through the contact form on our home page.`],
  [/^(price|prices|pricing|cost|how much|how much (does|do|will) (it|you) (cost|charge)|what (is|are) your (price|prices|pricing|rates))$/,
    `Pricing depends on your project. For a quote, email ${SITE.email} or use the contact form on our home page.`],
];

/** Answers common small talk without an AI call. Matches whole messages only; anything else returns null. */
export function getInstantReply(question: string): string | null {
  const text = question
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim()
    .replace(/(.)\1{2,}/gu, "$1");
  const rest = text.replace(greeting, "").trim();
  if (text && !rest) return "Hi! 👋 Welcome to UDVRANTO. Ask me about our services or tell me about your project idea.";
  return instantReplies.find(([pattern]) => pattern.test(rest))?.[1] ?? null;
}
