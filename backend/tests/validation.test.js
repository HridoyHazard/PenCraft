import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeRegExp,
  parsePagination,
  parseSearch,
  validateArticleInput,
  validateContactMessage,
  validateLogin,
  validatePassword,
  validateProfileUpdate,
  validateRegistration,
} from "../utils/validation.js";

const expectBadRequest = (fn, pattern) => {
  assert.throws(fn, (error) => {
    assert.equal(error.status, 400);
    if (pattern) assert.match(error.message, pattern);
    return true;
  });
};

test("registration normalizes name and email", () => {
  const result = validateRegistration({
    name: "  Ada Lovelace  ",
    email: "  ADA@Example.COM ",
    password: "analytical1engine",
  });

  assert.deepEqual(result, {
    name: "Ada Lovelace",
    email: "ada@example.com",
    password: "analytical1engine",
  });
});

test("registration rejects non-string credentials and weak passwords", () => {
  expectBadRequest(
    () =>
      validateRegistration({
        name: "Ada",
        email: { $ne: null },
        password: "strongpass1",
      }),
    /Email must be text/
  );
  expectBadRequest(
    () =>
      validateRegistration({
        name: "Ada",
        email: "ada@example.com",
        password: "short1",
      }),
    /at least 8/
  );
  expectBadRequest(
    () =>
      validateRegistration({
        name: "Ada",
        email: "ada@example.com",
        password: "onlyletters",
      }),
    /letter and one number/
  );
  expectBadRequest(
    () => validatePassword("a1".repeat(40)),
    /72 bytes/
  );
});

test("login keeps compatibility with existing shorter passwords but validates types", () => {
  assert.deepEqual(validateLogin({ email: "User@Example.com ", password: "123" }), {
    email: "user@example.com",
    password: "123",
  });
  expectBadRequest(
    () => validateLogin({ email: "user@example.com", password: { $ne: "" } }),
    /Password is required/
  );
  expectBadRequest(
    () => validateLogin({ email: "not-an-email", password: "123" }),
    /valid email/
  );
});

test("profile updates only whitelist allowed fields", () => {
  const result = validateProfileUpdate({
    name: "  New Name ",
    bio: "  A short bio. ",
    avatar: "/images/avatar-default.svg",
    _id: "attacker-controlled",
    isAdmin: true,
    password: "",
  });

  assert.deepEqual(result, {
    name: "New Name",
    bio: "A short bio.",
    avatar: "/images/avatar-default.svg",
  });
  expectBadRequest(() => validateProfileUpdate({ password: "" }), /No valid/);
  expectBadRequest(
    () => validateProfileUpdate({ avatar: "javascript:alert(1)" }),
    /valid URL/
  );
  expectBadRequest(
    () => validateProfileUpdate({ avatar: "/api/uploads/../.env" }),
    /valid URL/
  );
  expectBadRequest(
    () => validateProfileUpdate({ password: "weak" }),
    /at least 8/
  );
});

test("article validation strips ownership fields and rejects unsafe images", () => {
  const article = validateArticleInput({
    title: "  A careful title ",
    summary: "A summary that is long enough.",
    content: "This is a complete paragraph with enough words to publish.",
    image: "/api/uploads/image-123.webp",
    author: "someone-else",
    authorName: "Spoofed",
    timestamp: "2000-01-01",
    _id: "forced-id",
  });

  assert.deepEqual(Object.keys(article).sort(), [
    "content",
    "image",
    "summary",
    "title",
  ]);
  assert.equal(article.title, "A careful title");

  expectBadRequest(
    () =>
      validateArticleInput({
        title: "Title",
        summary: "A long enough summary.",
        content: "A long enough body for the story to publish.",
        image: "data:text/html,<script>alert(1)</script>",
      }),
    /uploaded image or a valid URL/
  );
  expectBadRequest(() => validateArticleInput({ title: "Only a title" }), /Summary is required/);
});

test("partial article updates accept only provided valid fields", () => {
  assert.deepEqual(validateArticleInput({ title: "Updated title", author: "x" }, { partial: true }), {
    title: "Updated title",
  });
  assert.deepEqual(validateArticleInput({ image: "" }, { partial: true }), {
    image: "",
  });
  expectBadRequest(
    () => validateArticleInput({ author: "x" }, { partial: true }),
    /No valid article fields/
  );
});

test("multiline story content keeps paragraph breaks but rejects control bytes", () => {
  const content =
    "The first paragraph has enough words to pass validation.\n\n" +
    "The second paragraph follows a blank line and should remain separate.";
  const article = validateArticleInput({
    title: "A story with paragraphs",
    summary: "A summary with enough detail for the list page.",
    content,
  });

  assert.equal(article.content, content);
  expectBadRequest(
    () =>
      validateArticleInput({
        title: "Bad content",
        summary: "A summary with enough detail for the list page.",
        content: `${content}\u0000`,
      }),
    /invalid characters/
  );
  expectBadRequest(
    () =>
      validateArticleInput({
        title: "Bad\nTitle",
        summary: "A summary with enough detail for the list page.",
        content,
      }),
    /invalid characters/
  );
});

test("contact validation requires useful content", () => {
  const message = validateContactMessage({
    name: " Reader ",
    email: "READER@example.com",
    subject: "  Hello there ",
    message: "  This message is long enough to be useful. ",
    website: "ignored-by-validator",
  });

  assert.equal(message.email, "reader@example.com");
  assert.equal(message.message, "This message is long enough to be useful.");
  expectBadRequest(
    () =>
      validateContactMessage({
        name: "Reader",
        email: "reader@example.com",
        subject: "Hi",
        message: "A long enough message.",
      }),
    /Subject must be at least 3/
  );
});

test("pagination and search inputs are bounded", () => {
  assert.deepEqual(parsePagination({ page: "3", limit: "999" }), {
    page: 3,
    limit: 50,
    skip: 100,
  });
  assert.deepEqual(parsePagination({ page: "-2", limit: "not-a-number" }), {
    page: 1,
    limit: 9,
    skip: 0,
  });
  assert.equal(parseSearch("  " + "a".repeat(120)), "a".repeat(80));
  assert.equal(parseSearch({ $ne: "" }), "");
});

test("search terms are escaped before becoming regular expressions", () => {
  const escaped = escapeRegExp("(a+)+$[test]");
  assert.doesNotThrow(() => new RegExp(escaped));
  assert.equal(escaped, "\\(a\\+\\)\\+\\$\\[test\\]");
});
