import express, { NextFunction, Request, Response } from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import type { Transport } from "@modelcontextprotocol/sdk/shared/transport.js";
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

  router.post("/mcp", async (req: Request, res: Response) => {
    try {
      const server = createMcpServer();
      // No sessionIdGenerator: stateless mode, a fresh server+transport per request.
      const transport = new StreamableHTTPServerTransport({});
      res.on("close", () => {
        void transport.close();
        void server.close();
      });
      await server.connect(transport as unknown as Transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      logger.error(`mcp: ${message}`);
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error" },
          id: null,
        });
      }
    }
  });

  router.get("/mcp", (_req: Request, res: Response) => {
    res.status(405).json({
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message:
          "Method not allowed. This MCP server runs in stateless mode and does not support GET streaming.",
      },
      id: null,
    });
  });

  router.delete("/mcp", (_req: Request, res: Response) => {
    res.status(405).json({
      jsonrpc: "2.0",
      error: {
        code: -32000,
        message:
          "Method not allowed. This MCP server runs in stateless mode and does not support session termination.",
      },
      id: null,
    });
  });
}

export default router;
