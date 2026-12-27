import dns from "node:dns";
import { app } from "../src/app";

dns.setDefaultResultOrder("ipv4first");

export default app;
