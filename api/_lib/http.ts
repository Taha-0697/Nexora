export function setCorsHeaders(res: any, methods = "GET, POST, PATCH, PUT, DELETE, OPTIONS") {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, Cookie");
}

export function sendJson(res: any, status: number, data: any) {
  res.setHeader("Content-Type", "application/json");
  res.statusCode = status;
  res.end(JSON.stringify(data));
}

export function parseBody(req: any): any {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export function getPathSegments(req: any, basePrefix: string): string[] {
  const qPath = req.query?.path;
  if (Array.isArray(qPath)) {
    return qPath.flatMap((p) => String(p).split("/")).filter(Boolean);
  }
  if (typeof qPath === "string" && qPath.trim()) {
    return qPath.split("/").filter(Boolean);
  }
  const pathname = String(req.url || "").split("?")[0];
  if (pathname.startsWith(basePrefix)) {
    return pathname.slice(basePrefix.length).split("/").filter(Boolean);
  }
  return [];
}

