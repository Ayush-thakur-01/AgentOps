import { Worker } from "bullmq";
import redisConnection from "../config/redis.js";

const agentWorker = new Worker(
  "agent-jobs",
  async (job) => {
    console.log("Processing job:", job.id);
    console.log("Job data:", job.data);

    return {
      success: true,
      message: "Agent job processed successfully",
    };
  },
  {
    connection: redisConnection,
  }
);

agentWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

agentWorker.on("failed", (job, error) => {
  console.error(`Job ${job?.id} failed:`, error);
});
export default agentWorker;