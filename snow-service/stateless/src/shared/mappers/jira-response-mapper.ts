import { SprintDataResponse } from '@dto/sprint';

export function transformSprintData(sprintIssues: Record<string, any>): SprintDataResponse {
    const { issues } = sprintIssues;
    const data = {
        sprintInformation: issues[0]?.fields?.sprint ?? {},
        epicData: [],
        sprintIssues: [],
    };

    const transformIssueFields = (issueField: Record<string, any>) => {
        const {
            statuscategorychangedate,
            timespent,
            created,
            epic,
            updated,
            flagged,
            summary,
            subtasks,
            issuetype,
            parent,
            project,
            priority,
            assignee,
            status,
            comment,
        } = issueField.fields;

        return {
            statuscategorychangedate,
            timespent,
            created,
            epic,
            updated,
            flagged,
            summary,
            subtasks,

            issuetype: issuetype
                ? {
                    self: issuetype?.self,
                    id: issuetype?.id,
                    description: issuetype?.description,
                    name: issuetype?.name,
                    subtask: issuetype?.subtask,
                    entityId: issuetype?.entityId,
                    hierarchyLevel: issuetype?.hierarchyLevel,
                }
                : undefined,

            parent: parent
                ? {
                    id: parent?.id,
                    key: parent?.key,
                    self: parent?.self,
                    fields: {
                        summary: parent?.fields?.summary,
                        status: parent?.fields?.status
                            ? {
                                self: parent.fields?.status?.self,
                                description: parent.fields?.status?.description,
                                name: parent.fields?.status?.name,
                                id: parent.fields?.status?.id,
                                statusCategory: {
                                    self: parent.fields?.status?.statusCategory?.self,
                                    id: parent.fields?.status?.statusCategory?.id,
                                    key: parent.fields?.status?.statusCategory?.key,
                                    colorName:
                                        parent.fields?.status?.statusCategory?.colorName,
                                    name: parent.fields?.status?.statusCategory?.name,
                                },
                            }
                            : undefined,
                        priority: parent?.fields?.priority
                            ? {
                                self: parent.fields?.priority?.self,
                                name: parent.fields?.priority?.name,
                                id: parent.fields?.priority?.id,
                            }
                            : undefined,
                        issuetype: parent?.fields?.issuetype
                            ? {
                                self: parent.fields?.issuetype?.self,
                                id: parent.fields?.issuetype?.id,
                                description: parent.fields?.issuetype?.description,
                                iconUrl: parent.fields?.issuetype?.iconUrl,
                                name: parent.fields?.issuetype?.name,
                                subtask: parent.fields?.issuetype?.subtask,
                                entityId: parent.fields?.issuetype?.entityId,
                                hierarchyLevel: parent.fields?.issuetype?.hierarchyLevel,
                            }
                            : undefined,
                    },
                }
                : undefined,

            project: project
                ? {
                    self: project?.self,
                    id: project?.id,
                    key: project?.key,
                    name: project?.name,
                    projectTypeKey: project?.projectTypeKey,
                    simplified: project?.simplified,
                }
                : undefined,

            priority: priority
                ? {
                    name: priority?.name,
                    id: priority?.id,
                }
                : undefined,

            assignee: assignee
                ? {
                    self: assignee?.self,
                    displayName: assignee?.displayName,
                    active: assignee?.active,
                    timeZone: assignee?.timeZone,
                    accountType: assignee?.accountType,
                }
                : undefined,

            status: status
                ? {
                    self: status?.self,
                    description: status?.description,
                    name: status?.name,
                    id: status?.id,
                    statusCategory: {
                        self: status?.statusCategory?.self,
                        id: status?.statusCategory?.id,
                        key: status?.statusCategory?.key,
                        colorName: status?.statusCategory?.colorName,
                        name: status?.statusCategory?.name,
                    },
                }
                : undefined,

            comment: comment
                ? {
                    comments:
                        comment?.comments?.map(
                            ({
                                self,
                                id,
                                author,
                                body,
                                updateAuthor,
                                created,
                                updated,
                                jsdPublic,
                            }: any) => ({
                                self,
                                id,
                                author,
                                body,
                                updateAuthor,
                                created,
                                updated,
                                jsdPublic,
                            }),
                        ) ?? [],
                    self: comment?.self,
                    maxResults: comment?.maxResults,
                    total: comment?.total,
                    startAt: comment?.startAt,
                }
                : undefined,
        };
    };

    data.sprintIssues = issues.map(({ id, self, key, fields }: Record<string, any>) => ({
        id,
        self,
        key,
        fields: transformIssueFields({ fields }),
    }));

    data.epicData = issues
        .filter(({ fields }: any) => fields?.issuetype?.name === 'Epic')
        .map(transformIssueFields);

    return data;
}
