import { env } from "@/common/utils/envConfig";
import { ipKeyGenerator, rateLimit } from "express-rate-limit";

const rateLimiter = rateLimit({
	windowMs: env.COMMON_RATE_LIMIT_WINDOW_MS, // in ms
	limit: env.COMMON_RATE_LIMIT_MAX_REQUESTS,
	message: "Too many requests, please try again later.",
	standardHeaders: true,
	legacyHeaders: false,
	keyGenerator: (req) => ipKeyGenerator(req.ip ?? ""),
});

export default rateLimiter;
