export const createSentimentRules = (): string => {
  return `
  <rule>Add an h3 heading of 'Team Sentiment' on a new line</rule>
  <rule>Using all of the comments in the issue describe the team sentiment where possible</rule>
  `;
};

export const createSentimentOutput = (issues: any[] | undefined, ragField: string): string => {
  const totals: any = {
    Amber: 0,
    Green: 0,
    Red: 0
  }
  for (const issue of issues ?? []) {
    if (issue.fields[ragField]) {
      totals[issue.fields[ragField].value]++
    }
  }
  return `
  <h4>RAG Status:</h4>

<p>Red: ${totals.Red} tasks are in critical condition and require immediate attention.</p>

<p>Amber: ${totals.Amber} tasks are facing issues that could escalate if not addressed.</p>

<p>Green: ${totals.Green} tasks are on track and progressing as planned.</p>
  `;
};