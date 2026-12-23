import express, { NextFunction, Request, Response } from "express";
import { toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { createMcpServer } from "#mcp/server.js";
import logger from "#utils/logger.js";

const MCP_ENABLED = process.env["MCP_ENABLED"] !== "false";

const ALLOWED_ORIGINS = process.env["ALLOWED_ORIGINS"]?.split(",") ?? [];
const LOCAL_HOSTS = ["localhost", "127.0.0.1", "[::1]"];

function isAllowedOrigin(origin: string | undefined): boolean {
  if (origin === undefined || ALLOWED_ORIGINS.includes(origin)) return true;
  return URL.canParse(origin) && LOCAL_HOSTS.includes(new URL(origin).hostname);
}

const router = express.Router();

if (MCP_ENABLED) {
  router.use("/mcp", (req: Request, res: Response, next: NextFunction) => {
    if (isAllowedOrigin(req.headers.origin)) return next();
    logger.warn(`mcp: rejected origin ${req.headers.origin}`);
    res.status(403).json({
      jsonrpc: "2.0",
      error: { code: -32000, message: "Origin not allowed" },
      id: null,
    });
  });

  const onerror = (error: Error) => logger.error(`mcp: ${error.message}`);
  const handler = toNodeHandler(
    createMcpHandler(createMcpServer, { onerror }),
    {
      onerror,
    },
  );

  router.all("/mcp", (req: Request, res: Response) =>
    handler(req, res, req.body),
  );
}

export default router;
