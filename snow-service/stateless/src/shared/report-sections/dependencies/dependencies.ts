export const createDependenciesRules = (): string => {
  return `
  <rule>Add an h3 heading of 'Dependencies' on a new line</rule>
  <rule>Using all of the comments in the issue describe any dependencies mentioning the following where possible: What is the dependency (label/name), Who are we dependent on, are they Actively Engaged Y/N, Any concerns</rule>
  `;
};
