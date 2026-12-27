import pino from "pino";

export const CORRELATION_HEADER = "x-correlation-id";

export const logger = pino({
  level: process.env.LOG_LEVEL ?? "info",
  base: { service: "study-room-booking" },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/** Every line written by the returned logger carries the request's ID. */
export const requestLogger = (correlationId: string) => logger.child({ correlationId });
