import { Queue } from "bullmq";
import redisConnection from "../config/redis.js";

const agentQueue = new Queue("agent-jobs", {
  connection: redisConnection,
});

export default agentQueue;