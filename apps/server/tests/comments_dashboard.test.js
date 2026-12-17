import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import {
  clearDatabase,
  connectTestDB,
  getTestApp,
  registerAndLogin,
  teardownTestDB,
} from './testHelper.js';

const app = getTestApp();

describe('Comments & Dashboard API', () => {
  let owner;
  let member;
  let outsider;
  let projectId;
  let issueId;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearDatabase();
    owner = await registerAndLogin(app, { name: 'Owner', email: 'owner@example.com' });
    member = await registerAndLogin(app, { name: 'Member', email: 'member@example.com' });
    outsider = await registerAndLogin(app, { name: 'Outsider', email: 'outsider@example.com' });

    const proj = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Tracker', key: 'TRK' });
    projectId = proj.body.data.project.id;

    await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ email: member.user.email });

    const issue = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Verify comment thread', assigneeId: member.user.id });
    issueId = issue.body.data.issue.id;
  });

  after(async () => {
    await teardownTestDB();
  });

  it('creates, lists, validates, and deletes comments with membership and authorship checks', async () => {
    // Non-member blocked
    const outsiderPost = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({ body: 'Sneaky comment' });
    assert.equal(outsiderPost.status, 403);

    // Empty body rejected
    const emptyBody = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ body: '   ' });
    assert.equal(emptyBody.status, 400);

    // Member posts comment, owner posts reply
    const c1 = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ body: 'Investigating this now' });
    assert.equal(c1.status, 201);

    const c2 = await request(app)
      .post(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ body: 'Thanks, keep me posted' });
    assert.equal(c2.status, 201);

    const list = await request(app)
      .get(`/api/issues/${issueId}/comments`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(list.status, 200);
    assert.equal(list.body.data.comments.length, 2);
    assert.equal(list.body.data.comments[0].body, 'Investigating this now');

    // Member cannot delete owner's comment
    const forbiddenDelete = await request(app)
      .delete(`/api/comments/${c2.body.data.comment.id}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(forbiddenDelete.status, 403);

    // Owner can delete member's comment
    const ownerDelete = await request(app)
      .delete(`/api/comments/${c1.body.data.comment.id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(ownerDelete.status, 200);
  });

  it('returns accurate dashboard summary scoped to the authenticated user', async () => {
    await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Completed setup', status: 'done', assigneeId: member.user.id });

    const memberDash = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(memberDash.status, 200);
    assert.equal(memberDash.body.data.projectCount, 1);
    assert.equal(memberDash.body.data.openIssuesCount, 1);
    assert.equal(memberDash.body.data.assignedToMeCount, 1);
    assert.equal(memberDash.body.data.issuesByStatus.todo, 1);
    assert.equal(memberDash.body.data.issuesByStatus.done, 1);

    const outsiderDash = await request(app)
      .get('/api/dashboard')
      .set('Authorization', `Bearer ${outsider.token}`);
    assert.equal(outsiderDash.status, 200);
    assert.equal(outsiderDash.body.data.projectCount, 0);
    assert.equal(outsiderDash.body.data.openIssuesCount, 0);
    assert.equal(outsiderDash.body.data.recentIssues.length, 0);
  });
});
