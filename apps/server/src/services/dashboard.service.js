import { ISSUE_STATUSES, Issue } from '../models/Issue.js';
import { Project } from '../models/Project.js';

/**
 * Aggregates project and issue metrics strictly across projects the user belongs to.
 */
export async function getDashboardSummary(userId) {
  const projectIds = await Project.find({ members: userId }).distinct('_id');

  const issuesByStatus = Object.fromEntries(ISSUE_STATUSES.map((status) => [status, 0]));

  if (projectIds.length === 0) {
    return {
      projectCount: 0,
      openIssuesCount: 0,
      assignedToMeCount: 0,
      issuesByStatus,
      recentIssues: [],
    };
  }

  const [statusCounts, assignedToMeCount, recentIssues] = await Promise.all([
    Issue.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Issue.countDocuments({
      project: { $in: projectIds },
      assignee: userId,
      status: { $ne: 'done' },
    }),
    Issue.find({ project: { $in: projectIds } })
      .populate('project', 'name key')
      .populate('assignee', 'name email')
      .sort({ updatedAt: -1 })
      .limit(8),
  ]);

  let openIssuesCount = 0;
  for (const row of statusCounts) {
    if (row._id in issuesByStatus) {
      issuesByStatus[row._id] = row.count;
      if (row._id !== 'done') {
        openIssuesCount += row.count;
      }
    }
  }

  return {
    projectCount: projectIds.length,
    openIssuesCount,
    assignedToMeCount,
    issuesByStatus,
    recentIssues,
  };
}
