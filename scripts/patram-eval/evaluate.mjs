import { readFile } from "node:fs/promises";

const FIXTURE_URL = new URL("./fixtures.json", import.meta.url);

function parseArgs(args) {
  const parsed = { selfTest: false, predictionsPath: null };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--self-test") parsed.selfTest = true;
    if (arg === "--predictions") parsed.predictionsPath = args[index + 1] ?? null;
  }
  return parsed;
}

function normalizeValue(value) {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "string") return value.trim().replace(/\s+/g, " ").toLocaleLowerCase("en-US");
  return JSON.stringify(value);
}

function asFieldMap(sample) {
  return Object.fromEntries(sample.fields.map((field) => [field.path, field]));
}

function selfTestPredictions(fixtures) {
  return {
    samples: fixtures.samples.map((sample) => ({
      id: sample.id,
      fields: Object.fromEntries(
        sample.fields.map((field) => [field.path, { value: field.value, status: field.status }]),
      ),
      answers: Object.fromEntries(
        sample.queries.map((query) => [
          query.id,
          {
            answer: query.answer,
            pageReferences: query.supportingPages,
            evidence: query.evidence,
          },
        ]),
      ),
    })),
  };
}

function evaluate(fixtures, predictions) {
  const predictionById = new Map((predictions.samples ?? []).map((sample) => [sample.id, sample]));
  const extraction = { total: 0, valueCorrect: 0, statusCorrect: 0, exactCorrect: 0 };
  const retrieval = { total: 0, answerCorrect: 0, grounded: 0, abstentionCorrect: 0 };
  const mismatches = [];

  for (const reference of fixtures.samples) {
    const candidate = predictionById.get(reference.id);
    if (!candidate) {
      mismatches.push(`${reference.id}: no prediction sample`);
      extraction.total += reference.fields.length;
      retrieval.total += reference.queries.length;
      continue;
    }

    const goldFields = asFieldMap(reference);
    for (const [path, expected] of Object.entries(goldFields)) {
      extraction.total += 1;
      const actual = candidate.fields?.[path];
      const actualValue = actual?.value ?? null;
      const valueCorrect = normalizeValue(actualValue) === normalizeValue(expected.value);
      const statusCorrect = actual?.status === expected.status;
      if (valueCorrect) extraction.valueCorrect += 1;
      if (statusCorrect) extraction.statusCorrect += 1;
      if (valueCorrect && statusCorrect) extraction.exactCorrect += 1;
      if (!valueCorrect || !statusCorrect) {
        mismatches.push(`${reference.id}.${path}: expected ${expected.status}/${JSON.stringify(expected.value)}, got ${actual?.status ?? "missing"}/${JSON.stringify(actualValue)}`);
      }
    }

    const sourceByPage = new Map(reference.sourcePages.map((page) => [page.page, page.text]));
    for (const query of reference.queries) {
      retrieval.total += 1;
      const actual = candidate.answers?.[query.id];
      const actualAnswer = actual?.answer ?? null;
      const answerCorrect = normalizeValue(actualAnswer) === normalizeValue(query.answer);
      if (answerCorrect) retrieval.answerCorrect += 1;
      if (query.answer === null && actualAnswer === null) retrieval.abstentionCorrect += 1;

      const references = Array.isArray(actual?.pageReferences) ? actual.pageReferences : [];
      const evidence = typeof actual?.evidence === "string" ? actual.evidence.trim() : "";
      const grounded = query.answer === null
        ? actualAnswer === null && references.length === 0
        : answerCorrect && query.supportingPages.some((page) =>
            references.includes(page) && evidence.length > 0 && (sourceByPage.get(page) ?? "").toLocaleLowerCase("en-US").includes(evidence.toLocaleLowerCase("en-US")),
          );
      if (grounded) retrieval.grounded += 1;
      if (!answerCorrect || !grounded) {
        mismatches.push(`${reference.id}.${query.id}: answer ${answerCorrect ? "correct" : "incorrect"}; citation ${grounded ? "grounded" : "not grounded"}`);
      }
    }
  }

  const rate = (value, total) => total ? Number((value / total).toFixed(4)) : 0;
  return {
    extraction: {
      fields: extraction.total,
      valueAccuracy: rate(extraction.valueCorrect, extraction.total),
      statusAccuracy: rate(extraction.statusCorrect, extraction.total),
      exactFieldAccuracy: rate(extraction.exactCorrect, extraction.total),
    },
    retrieval: {
      questions: retrieval.total,
      exactAnswerAccuracy: rate(retrieval.answerCorrect, retrieval.total),
      groundedCitationRate: rate(retrieval.grounded, retrieval.total),
      abstentionAccuracy: rate(retrieval.abstentionCorrect, retrieval.total),
    },
    mismatches,
  };
}

const args = parseArgs(process.argv.slice(2));
if (!args.selfTest && !args.predictionsPath) {
  console.error("Usage: bun run eval:patram -- --self-test | --predictions <path.json>");
  process.exitCode = 2;
} else {
  const fixtures = JSON.parse(await readFile(FIXTURE_URL, "utf8"));
  const predictions = args.selfTest
    ? selfTestPredictions(fixtures)
    : JSON.parse(await readFile(args.predictionsPath, "utf8"));
  const report = evaluate(fixtures, predictions);
  console.log(JSON.stringify({ kind: args.selfTest ? "metric-self-test-not-model-results" : "prediction-evaluation", ...report }, null, 2));
  if (!args.selfTest && report.mismatches.length > 0) process.exitCode = 1;
}