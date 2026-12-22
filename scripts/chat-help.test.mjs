import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

// Node needs the file extension that the app's bundler adds.
registerHooks({
  resolve: (specifier, context, next) => next(specifier === "./site-data" ? "./site-data.ts" : specifier, context),
});
const { getInstantReply } = await import("../src/lib/chat-help.ts");

test("common messages get an instant reply", () => {
  for (const [message, expected] of [
    ["hi", /Welcome/], ["Hello!!", /Welcome/], ["hiiii 👋", /Welcome/], ["Heyy there", /Welcome/], ["hellooo", /Welcome/],
    ["Assalamu Alaikum", /Welcome/], ["আসসালামু আলাইকুম", /Welcome/], ["হ্যালো", /Welcome/], ["Good morning", /Welcome/],
    ["Hi, how are you?", /doing great/], ["What's up?", /doing great/], ["Thank you so much!", /welcome!/], ["bye", /Goodbye/],
    ["Who are you?", /assistant/], ["Hello, what services do you offer?", /We offer/],
    ["How can I contact you?", /contact form/], ["is there any phone number", /best way to reach us/], ["How much does it cost?", /quote/],
  ]) assert.match(getInstantReply(message) ?? "null", expected, message);
});

test("everything else goes to the AI", () => {
  for (const message of [
    "Hi, I need a Flutter app", "hire a React team", "history", "Can you do AWS migration?", "yes", "ok", "?", "👋",
    "do you have a mobile app", "how much does a mobile app cost", "thanks, but what about security?",
  ]) assert.equal(getInstantReply(message), null, message);
});
