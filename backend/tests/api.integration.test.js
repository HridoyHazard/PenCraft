import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import request from "supertest";

process.env.NODE_ENV = "test";

const runDatabaseTests = process.env.RUN_DB_TESTS === "1";

if (!runDatabaseTests) {
  test(
    "API integration workflow",
    { skip: "Set RUN_DB_TESTS=1 to run the workflow against the configured MongoDB database" },
    () => {}
  );
} else {
  const { default: app } = await import("../app.js");
  const { default: connectDB } = await import("../config/db.js");
  const { default: mongoose } = await import("mongoose");
  const { default: User } = await import("../models/userModel.js");
  const { default: Article } = await import("../models/Article.js");
  const { default: ContactMessage } = await import("../models/ContactMessage.js");

  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const password = "PenCraftTest2026!";
  const emailOne = `pencraft.audit.${suffix}.one@example.com`;
  const emailTwo = `pencraft.audit.${suffix}.two@example.com`;
  const createdUserIds = [];
  const createdEmails = [emailOne, emailTwo];
  const uploadedFiles = [];
  const uniqueTitle = `Audit story ${suffix}`;
  let memoryServer;
  let userOneId;
  let userTwoId;
  let articleId;

  const agentOne = request.agent(app);
  const agentTwo = request.agent(app);

  test.before(async () => {
    if (process.env.TEST_MONGO_URI) {
      await connectDB(process.env.TEST_MONGO_URI);
    } else {
      const { MongoMemoryServer } = await import("mongodb-memory-server-core");
      memoryServer = await MongoMemoryServer.create({
        instance: {
          ip: "127.0.0.1",
          dbName: "pencraft_test",
          launchTimeout: 30000,
        },
      });
      await connectDB(memoryServer.getUri("pencraft_test"));
    }
  });

  test.after(async () => {
    try {
      if (mongoose.connection.readyState === 1) {
        if (createdUserIds.length) {
          await Article.deleteMany({ author: { $in: createdUserIds } });
          await User.deleteMany({ _id: { $in: createdUserIds } });
        }
        await Article.deleteMany({ title: uniqueTitle });
        await ContactMessage.deleteMany({ email: { $in: createdEmails } });
      }

      for (const filePath of uploadedFiles) {
        await fs.unlink(filePath).catch(() => {});
      }
    } finally {
      await mongoose.disconnect().catch(() => {});
      if (memoryServer) await memoryServer.stop();
    }
  });

  test("complete API workflow: auth, ownership, uploads, contact, and cleanup", async (t) => {
    await t.test("registration validates input and never exposes password data", async () => {
      const weak = await request(app).post("/api/users").send({
        name: "Weak User",
        email: emailOne,
        password: "short",
      });
      assert.equal(weak.status, 400);

      const injection = await request(app).post("/api/users/auth").send({
        email: { $ne: null },
        password: { $ne: "" },
      });
      assert.equal(injection.status, 400);

      const registered = await agentOne.post("/api/users").send({
        name: "Audit Writer One",
        email: `  ${emailOne.toUpperCase()}  `,
        password,
      });
      assert.equal(registered.status, 201);
      assert.equal(registered.body.email, emailOne);
      assert.equal(registered.body.password, undefined);
      assert.ok(registered.headers["set-cookie"][0].includes("HttpOnly"));
      assert.ok(registered.headers["set-cookie"][0].includes("SameSite=Strict"));
      userOneId = registered.body._id;
      createdUserIds.push(userOneId);

      const registeredTwo = await agentTwo.post("/api/users").send({
        name: "Audit Writer Two",
        email: emailTwo,
        password,
      });
      assert.equal(registeredTwo.status, 201);
      userTwoId = registeredTwo.body._id;
      createdUserIds.push(userTwoId);

      const duplicate = await request(app).post("/api/users").send({
        name: "Duplicate",
        email: emailOne,
        password,
      });
      assert.equal(duplicate.status, 409);
    });

    await t.test("public user endpoints omit emails and password hashes", async () => {
      const list = await request(app).get("/api/users");
      assert.equal(list.status, 200);
      assert.ok(Array.isArray(list.body));
      for (const user of list.body) {
        assert.equal(user.password, undefined);
        assert.equal(user.email, undefined);
      }

      const one = await request(app).get(`/api/users/${userOneId}`);
      assert.equal(one.status, 200);
      assert.equal(one.body.name, "Audit Writer One");
      assert.equal(one.body.password, undefined);
      assert.equal(one.body.email, undefined);

      const missing = await request(app).get("/api/users/000000000000000000000000");
      assert.equal(missing.status, 404);
    });

    await t.test("profile update does not re-hash or corrupt the existing password", async () => {
      const profile = await agentOne.get("/api/users/profile");
      assert.equal(profile.status, 200);
      assert.equal(profile.body.email, emailOne);

      const updated = await agentOne.put("/api/users/profile").send({
        name: "Audit Writer Renamed",
        bio: "Testing that profile saves keep the password intact.",
        _id: userTwoId,
        isAdmin: true,
        password: "",
      });
      assert.equal(updated.status, 200);
      assert.equal(updated.body._id, userOneId);
      assert.equal(updated.body.name, "Audit Writer Renamed");
      assert.equal(updated.body.password, undefined);

      const logout = await agentOne.post("/api/users/logout");
      assert.equal(logout.status, 200);

      const login = await agentOne.post("/api/users/auth").send({
        email: emailOne,
        password,
      });
      assert.equal(login.status, 200);
      assert.equal(login.body.name, "Audit Writer Renamed");

      const badLogin = await request(app).post("/api/users/auth").send({
        email: emailOne,
        password: "WrongPassword123",
      });
      assert.equal(badLogin.status, 401);
    });

    await t.test("article writes require auth and enforce ownership", async () => {
      const payload = {
        title: uniqueTitle,
        summary: "A carefully written summary used by the integration test.",
        content:
          "This is the full body of the audit story. It is long enough to pass validation and is only used by the integration test.",
        image: "/images/article1.png",
        author: userTwoId,
        authorName: "Spoofed Author",
      };

      const anonymousCreate = await request(app).post("/api/articles").send(payload);
      assert.equal(anonymousCreate.status, 401);

      const created = await agentOne.post("/api/articles").send(payload);
      assert.equal(created.status, 201);
      assert.equal(created.body.author, userOneId);
      assert.equal(created.body.authorName, "Audit Writer Renamed");
      assert.equal(created.body.content, payload.content);
      articleId = created.body._id;

      const list = await request(app)
        .get("/api/articles")
        .query({ search: suffix, limit: 1 });
      assert.equal(list.status, 200);
      assert.equal(list.body.total, 1);
      assert.equal(list.body.articles[0]._id, articleId);
      assert.equal(list.body.articles[0].content, undefined);
      assert.ok(list.body.articles[0].authorAvatar);

      const detail = await request(app).get(`/api/articles/${articleId}`);
      assert.equal(detail.status, 200);
      assert.equal(detail.body.content, payload.content);

      const byAuthor = await request(app).get(`/api/articles/author/${userOneId}`);
      assert.equal(byAuthor.status, 200);
      assert.equal(byAuthor.body.total, 1);
      assert.equal(byAuthor.body.articles[0].content, undefined);

      const anonymousUpdate = await request(app)
        .put(`/api/articles/${articleId}`)
        .send({ title: "Anonymous edit attempt" });
      assert.equal(anonymousUpdate.status, 401);

      const foreignUpdate = await agentTwo
        .put(`/api/articles/${articleId}`)
        .send({ title: "Foreign edit attempt" });
      assert.equal(foreignUpdate.status, 403);

      const foreignDelete = await agentTwo.delete(`/api/articles/${articleId}`);
      assert.equal(foreignDelete.status, 403);

      const ownerUpdate = await agentOne
        .put(`/api/articles/${articleId}`)
        .send({ title: `${uniqueTitle} revised`, author: userTwoId });
      assert.equal(ownerUpdate.status, 200);
      assert.equal(ownerUpdate.body.title, `${uniqueTitle} revised`);
      assert.equal(ownerUpdate.body.author, userOneId);
    });

    await t.test("dashboard stats reflect real records for the signed-in user", async () => {
      const stats = await agentOne.get("/api/articles/stats/overview");
      assert.equal(stats.status, 200);
      assert.equal(typeof stats.body.totalArticles, "number");
      assert.equal(typeof stats.body.totalAuthors, "number");
      assert.equal(stats.body.myArticles, 1);
      assert.ok(Array.isArray(stats.body.recentArticles));
      assert.ok(stats.body.recentArticles.some((article) => article._id === articleId));

      const statsTwo = await agentTwo.get("/api/articles/stats/overview");
      assert.equal(statsTwo.status, 200);
      assert.equal(statsTwo.body.myArticles, 0);

      const anonymous = await request(app).get("/api/articles/stats/overview");
      assert.equal(anonymous.status, 401);
    });

    await t.test("image uploads require auth, validate bytes, and are served safely", async () => {
      const png = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Wl2ZQAAAABJRU5ErkJggg==",
        "base64"
      );

      const anonymous = await request(app)
        .post("/api/upload")
        .attach("image", png, { filename: "pixel.png", contentType: "image/png" });
      assert.equal(anonymous.status, 401);

      const fake = await agentOne
        .post("/api/upload")
        .attach("image", Buffer.from("<html><script>alert(1)</script></html>"), {
          filename: "fake.png",
          contentType: "image/png",
        });
      assert.equal(fake.status, 400);

      const valid = await agentOne
        .post("/api/upload")
        .attach("image", png, { filename: "pixel.png", contentType: "image/png" });
      assert.equal(valid.status, 201);
      assert.match(valid.body.image, /^\/api\/uploads\/image-[a-f0-9-]+\.png$/);

      uploadedFiles.push(path.resolve("uploads", path.basename(valid.body.image)));

      const served = await request(app).get(valid.body.image);
      assert.equal(served.status, 200);
      assert.match(served.headers["content-type"], /image\/png/);
      assert.equal(served.headers["x-content-type-options"], "nosniff");
      assert.equal(served.headers["cache-control"], "public, max-age=604800, immutable");

      const avatarUpdate = await agentOne
        .put("/api/users/profile")
        .send({ avatar: valid.body.image });
      assert.equal(avatarUpdate.status, 200);
      assert.equal(avatarUpdate.body.avatar, valid.body.image);
    });

    await t.test("contact form validates and persists real messages", async () => {
      const invalid = await request(app).post("/api/contact").send({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "Too short",
      });
      assert.equal(invalid.status, 400);

      const contactEmail = `pencraft.audit.${suffix}.contact@example.com`;
      createdEmails.push(contactEmail);

      const honeypot = await request(app).post("/api/contact").send({
        name: "Spam Bot",
        email: contactEmail,
        subject: "Spam subject",
        message: "This should be silently ignored by the honeypot.",
        website: "https://spam.example",
      });
      assert.equal(honeypot.status, 201);
      assert.equal(await ContactMessage.exists({ email: contactEmail }), null);

      const valid = await request(app).post("/api/contact").send({
        name: "Audit Reader",
        email: contactEmail,
        subject: "A note about the journal",
        message: "This is a real contact message created by the integration test.",
        website: "",
      });
      assert.equal(valid.status, 201);
      assert.ok(await ContactMessage.exists({ email: contactEmail }));
    });

    await t.test("owners can delete their stories and logout revokes the session", async () => {
      const deleted = await agentOne.delete(`/api/articles/${articleId}`);
      assert.equal(deleted.status, 200);

      const missing = await request(app).get(`/api/articles/${articleId}`);
      assert.equal(missing.status, 404);

      const stats = await agentOne.get("/api/articles/stats/overview");
      assert.equal(stats.body.myArticles, 0);

      const logout = await agentOne.post("/api/users/logout");
      assert.equal(logout.status, 200);

      const profile = await agentOne.get("/api/users/profile");
      assert.equal(profile.status, 401);
    });
  });
}
