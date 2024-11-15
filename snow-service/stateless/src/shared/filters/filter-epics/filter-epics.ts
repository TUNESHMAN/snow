import { Comment, Epic } from '@dto/jira';

export const filterEpicData = (epicData: Epic[]) => {
  return epicData.map((epic: Epic) => {
    const comments = epic.comment?.comments.map((comment: Comment) => ({
      body: comment.body,
      updated: comment.updated,
    }));
    return { summary: epic.summary, comments };
  });
};
