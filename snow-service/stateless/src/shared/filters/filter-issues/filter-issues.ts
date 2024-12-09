import { Comment, Issue } from '@dto/jira';

export const filterIssueData = (issueData: Issue[]) => {
  return issueData.map((issue: Issue) => {
    const comments = issue.fields.comment?.comments.map((comment: Comment) => ({
      body: comment.body,
      updated: comment.updated,
    }));
    return {
      summary: issue.fields.summary,
      comments,
      status: { name: issue.fields?.status?.name },
    };
  });
};
