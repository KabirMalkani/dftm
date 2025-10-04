import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

// Run every night at 2 AM
crons.cron("process domains", "0 2 * * *", api.ai.processTopDomains, {});

export default crons;
