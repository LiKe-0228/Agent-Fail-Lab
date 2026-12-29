// Compare each service against an independently supplied expectation.
// A shared API can legitimately have a different build ID than the frontend.
export function checkBuilds(expected, observed) {
  const problems = [];
  for (const [service, wanted] of Object.entries(expected)) {
    const actual = observed[service];
    if (!wanted || !actual) {
      problems.push({ service, reason: 'unknown' });
    } else if (wanted !== actual) {
      problems.push({ service, reason: 'mismatch', wanted, actual });
    }
  }
  return problems;
}
