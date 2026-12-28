import "dotenv/config";
import app from "./app.js";
import "./queues/agent.worker.js";

const PORT = process.env.PORT || 5050;

app.listen(PORT, () => {
  console.log(`AgentOps API running on port ${PORT}`);
});