export const reportPrompt = `
From the JSON array given, process it to produce the desired output. Each item in the array is an Epic, and has fields for comments, which is an array containing an object with a body field and an updated field.
Using the body field from each comment, look for an update on the the project status, which may look like 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.
Order comments so the most recent comment with a project status is used, and do the ordering based of the updated field. 
Don't use project status from earlier comments only use the most recent when creating the output.
Rules for creating the output. 
<rules>
    <rule>Count the total number of Epics and store it as 'totalNumberOfEpics'.</rule>
    <rule>Count the number of epics where the status is 'on schedule' 'behind schedule' 'ahead of schedule' or words to that effect.</rule>
    <rule>Create count variables for 'on schedule' 'behind schedule' 'ahead of schedule' named numOfOnScheduleEpics, numOfBehindScheduleEpics & numOfAheadOfScheduleEpics respectively, and when returning the response give textual descriptions instead of the variable names.</rule>
    <rule>For each epic in the array, display the value of the summary field, and then a concise and high level summary of the combinaton of each of the body fields from the comments. 
    Place all of these below the requested results asked for below, and for each epic display contents like this:
    summary value
    comments summary
    </rule>
</rules>
Return results as a bullet point list.
`;
