import { MongoMemoryServer } from "mongodb-memory-server-core";

const port = Number(process.env.MEMORY_DB_PORT) || 27017;
const dbName = process.env.MEMORY_DB_NAME || "pencraft";

const server = await MongoMemoryServer.create({
  instance: { port, ip: "127.0.0.1", dbName, launchTimeout: 30000 },
  ...(process.env.MONGOMS_VERSION
    ? { binary: { version: process.env.MONGOMS_VERSION } }
    : {}),
});

console.log(`In-memory MongoDB ready: ${server.getUri(dbName)}`);
console.log("Data is temporary and is removed when this process stops.");

const stop = async () => {
  await server.stop();
  process.exit(0);
};

process.on("SIGINT", stop);
process.on("SIGTERM", stop);
