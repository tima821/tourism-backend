import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const docsDir = path.dirname(fileURLToPath(import.meta.url));
const failures = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(fullPath) : [fullPath];
  });
}

const markdownFiles = walk(docsDir).filter((file) => file.endsWith(".md"));
let jsonExampleCount = 0;

for (const file of markdownFiles) {
  const content = fs.readFileSync(file, "utf8");

  for (const match of content.matchAll(/```json\s*\r?\n([\s\S]*?)\r?\n```/g)) {
    jsonExampleCount += 1;
    try {
      JSON.parse(match[1]);
    } catch (error) {
      failures.push(
        `${path.relative(docsDir, file)} JSON block ${jsonExampleCount}: ${error.message}`,
      );
    }
  }

  for (const match of content.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const link = match[1].replace(/^<|>$/g, "");
    if (/^(https?:|mailto:)/.test(link)) continue;

    const targetPart = link.split("#", 1)[0];
    if (!targetPart) continue;

    const target = path.resolve(path.dirname(file), decodeURIComponent(targetPart));
    if (!fs.existsSync(target)) {
      failures.push(`${path.relative(docsDir, file)} has missing link target: ${link}`);
    }
  }
}

const coverage = fs.readFileSync(path.join(docsDir, "route-coverage.md"), "utf8");
const coverageRows = [...coverage.matchAll(/^\|\s+(\d+)\s+\|/gm)].map((match) =>
  Number(match[1]),
);
if (coverageRows.length !== 47) {
  failures.push(`route-coverage.md has ${coverageRows.length} numbered rows; expected 47.`);
}
if (coverageRows.some((value, index) => value !== index + 1)) {
  failures.push("route-coverage.md row numbers are not a continuous 1..47 sequence.");
}

const openApi = fs.readFileSync(path.join(docsDir, "openapi.yaml"), "utf8");
const operationIds = [...openApi.matchAll(/^\s{6}operationId:\s+([^\s]+)\s*$/gm)].map(
  (match) => match[1],
);
if (operationIds.length !== 48) {
  failures.push(`openapi.yaml has ${operationIds.length} operations; expected 48.`);
}
const duplicateOperationIds = operationIds.filter(
  (operationId, index) => operationIds.indexOf(operationId) !== index,
);
if (duplicateOperationIds.length) {
  failures.push(`Duplicate operationId values: ${[...new Set(duplicateOperationIds)].join(", ")}`);
}

const expectedOperations = [
  "POST /register",
  "POST /verify-account",
  "POST /login",
  "POST /forget-password",
  "POST /verify-code",
  "POST /reset-password",
  "GET /user",
  "GET /profile",
  "POST /logout",
  "GET /trips",
  "POST /trips",
  "GET /trips/details",
  "GET /trips/{trip}",
  "PUT /trips/{trip}",
  "PATCH /trips/{trip}",
  "DELETE /trips/{trip}",
  "PUT /trips/{trip}/accept",
  "PUT /trips/{trip}/reject",
  "GET /trip-request-types",
  "POST /trip-requests",
  "GET /trip-requests/{id}",
  "PUT /trip-requests/{id}",
  "DELETE /trip-requests/{id}",
  "GET /my-trip-requests",
  "PUT /trip-requests/{id}/status",
  "GET /booking-types",
  "POST /bookings",
  "GET /my-bookings",
  "PATCH /bookings/{id}/status",
  "PUT /bookings/{id}",
  "DELETE /bookings/{id}",
  "POST /payments/pay",
  "GET /my-payments",
  "GET /lodgings",
  "POST /lodgings",
  "GET /lodgings/{hotel}",
  "PUT /lodgings/{hotel}",
  "DELETE /lodgings/{hotel}",
  "GET /transit-providers",
  "POST /transit-providers",
  "GET /transit-providers/{transportCompany}",
  "PUT /transit-providers/{transportCompany}",
  "DELETE /transit-providers/{transportCompany}",
  "GET /travel-paths",
  "POST /travel-paths",
  "GET /travel-paths/{travelRoute}",
  "PUT /travel-paths/{travelRoute}",
  "DELETE /travel-paths/{travelRoute}",
];

const actualOperations = [];
let currentOpenApiPath = null;
for (const line of openApi.split(/\r?\n/)) {
  const pathMatch = line.match(/^  (\/[^:]+):$/);
  if (pathMatch) {
    currentOpenApiPath = pathMatch[1];
    continue;
  }
  if (/^components:/.test(line)) currentOpenApiPath = null;

  const methodMatch = line.match(/^    (get|post|put|patch|delete):$/);
  if (currentOpenApiPath && methodMatch) {
    actualOperations.push(`${methodMatch[1].toUpperCase()} ${currentOpenApiPath}`);
  }
}

for (const operation of expectedOperations) {
  if (!actualOperations.includes(operation)) {
    failures.push(`openapi.yaml is missing operation: ${operation}`);
  }
}
for (const operation of actualOperations) {
  if (!expectedOperations.includes(operation)) {
    failures.push(`openapi.yaml has an unexpected operation: ${operation}`);
  }
}

const componentDefinitions = new Set();
let componentSection = null;
for (const line of openApi.split(/\r?\n/)) {
  const sectionMatch = line.match(/^  (parameters|responses|schemas):$/);
  if (sectionMatch) {
    componentSection = sectionMatch[1];
    continue;
  }

  const definitionMatch = line.match(/^    ([A-Za-z0-9]+):$/);
  if (componentSection && definitionMatch) {
    componentDefinitions.add(`${componentSection}/${definitionMatch[1]}`);
    continue;
  }

  if (/^  [A-Za-z]/.test(line)) componentSection = null;
}

const localReferences = [...openApi.matchAll(/\$ref:\s+'#\/components\/(schemas|responses|parameters)\/([A-Za-z0-9]+)'/g)].map(
  (match) => `${match[1]}/${match[2]}`,
);
for (const reference of new Set(localReferences)) {
  if (!componentDefinitions.has(reference)) {
    failures.push(`openapi.yaml has an unresolved local reference: ${reference}`);
  }
}

if (!/^components:\s*$/m.test(openApi)) {
  failures.push("openapi.yaml has no root components section.");
}
if ((openApi.match(/^components:\s*$/gm) ?? []).length !== 1) {
  failures.push("openapi.yaml must have exactly one root components section.");
}

if (failures.length) {
  console.error(failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log(
  `Documentation checks passed: ${markdownFiles.length} Markdown files, ${jsonExampleCount} JSON examples, 47 route entries, 48 OpenAPI operations, and ${localReferences.length} resolved local references.`,
);
