import { CustomField } from '@dto/custom-field';

export const createRAGOutput = (
  issues: any[] | undefined,
  ragField: string,
): string => {
  const totals: any = {
    Amber: 0,
    Green: 0,
    Red: 0,
  };
  for (const issue of issues ?? []) {
    if (issue.fields[ragField]) {
      totals[issue.fields[ragField].value]++;
    }
  }
  return `
  <h4>RAG Status:</h4>

<p>Red: ${totals.Red} tasks are in critical condition and require immediate attention.</p>

<p>Amber: ${totals.Amber} tasks are facing issues that could escalate if not addressed.</p>

<p>Green: ${totals.Green} tasks are on track and progressing as planned.</p>
  `;
};

export const createSentimentOutput = (
  issues: any[] | undefined,
  sentimentField: string,
): string => {
  const totals: any = {
    Positive: 0,
    Negative: 0,
    Neutral: 0,
  };
  for (const issue of issues ?? []) {
    if (issue.fields[sentimentField]) {
      totals[issue.fields[sentimentField].value]++;
    }
  }
  return `
  <h4>Sentiment:</h4>

<p>Positive: ${totals.Positive} tasks where the team feels good about their work and the project.</p>

<p>Neutral: ${totals.Neutral} tasks where the team is functioning adequately but not fully engaged.</p>

<p>Negative: ${totals.Negative} tasks where the team is experiencing dissatisfaction or frustration.</p>
  `;
};

export const createCustomFieldsJSON = (
  issues: any[] | undefined,
  customFields: CustomField[],
): string => {
  const customFieldsOutput: any = {};
  for (const issue of issues ?? []) {
    for (const customField of customFields) {
      if (issue.fields[`customfield_${customField.id}`]) {
        if (!customFieldsOutput[customField.name]) {
          customFieldsOutput[customField.name] = {
            description: customField.description,
            issues: [],
          };
        }
        customFieldsOutput[customField.name].issues = [
          ...customFieldsOutput[customField.name].issues,
          {
            summary: issue.summary,
            value:
              typeof issue.fields[`customfield_${customField.id}`] === 'string'
                ? issue.fields[`customfield_${customField.id}`]
                : '',
          },
        ];

        if (
          customField.fieldType ===
          'com.atlassian.jira.plugin.system.customfieldtypes:select'
        ) {
          if (
            !customFieldsOutput[customField.name][
              issue.fields[`customfield_${customField.id}`].value
            ]
          ) {
            customFieldsOutput[customField.name][
              issue.fields[`customfield_${customField.id}`].value
            ] = 0;
          }
          customFieldsOutput[customField.name][
            issue.fields[`customfield_${customField.id}`].value
          ]++;
        }
      }
    }
  }

  if (Object.keys(customFieldsOutput).length === 0) {
    return '';
  }

  return JSON.stringify(customFieldsOutput, null, 2);
};
