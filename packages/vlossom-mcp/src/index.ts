#!/usr/bin/env node
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './server';

serveStdio(createServer, {
    onerror: (error) => process.stderr.write(`vlossom-mcp: ${error.message}\n`),
});
