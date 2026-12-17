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

describe('Issues CRUD, Assignment, Filtering & Validation API', () => {
  let owner;
  let member;
  let outsider;
  let projectId;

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
      .send({ name: 'Issue Hub', key: 'IH' });
    projectId = proj.body.data.project.id;

    await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ email: member.user.email });
  });

  after(async () => {
    await teardownTestDB();
  });

  it('creates, reads, updates, filters, and deletes issues with proper access control', async () => {
    // Non-member cannot create issue
    const outsiderCreate = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${outsider.token}`)
      .send({ title: 'Blocked request' });
    assert.equal(outsiderCreate.status, 403);

    // Member creates issue assigned to self
    const first = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({
        title: 'Fix login redirect',
        description: 'Redirects fail after JWT expiry',
        priority: 'high',
        status: 'in_progress',
        assigneeId: member.user.id,
      });
    assert.equal(first.status, 201);
    assert.equal(first.body.data.issue.issueNumber, 1);
    assert.equal(first.body.data.issue.assignee.id || first.body.data.issue.assignee._id, member.user.id);

    // Owner creates second unassigned issue
    const second = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Add dark mode toggle',
        priority: 'low',
        status: 'todo',
      });
    assert.equal(second.status, 201);
    assert.equal(second.body.data.issue.issueNumber, 2);

    // Filter by status & search
    const filtered = await request(app)
      .get(`/api/projects/${projectId}/issues?status=in_progress&search=redirect`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.data.issues.length, 1);
    assert.equal(filtered.body.data.issues[0].title, 'Fix login redirect');

    // Filter unassigned
    const unassigned = await request(app)
      .get(`/api/projects/${projectId}/issues?assignee=unassigned`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(unassigned.status, 200);
    assert.equal(unassigned.body.data.issues.length, 1);
    assert.equal(unassigned.body.data.issues[0].title, 'Add dark mode toggle');

    // Member cannot delete owner-reported issue (member is neither reporter nor owner)
    const forbiddenDelete = await request(app)
      .delete(`/api/issues/${second.body.data.issue.id}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(forbiddenDelete.status, 403);

    // Member updates issue status & priority
    const updated = await request(app)
      .patch(`/api/issues/${second.body.data.issue.id}`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ status: 'done', priority: 'medium', assigneeId: owner.user.id });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.issue.status, 'done');
    assert.equal(updated.body.data.issue.assignee.email, owner.user.email);

    // Reporter (member) can delete their own issue
    const deleted = await request(app)
      .delete(`/api/issues/${first.body.data.issue.id}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(deleted.status, 200);
  });

  it('rejects assigning a non-member (400) and invalid issue status/priority (400)', async () => {
    const nonMemberAssign = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Assign outsider test',
        assigneeId: outsider.user.id,
      });
    assert.equal(nonMemberAssign.status, 400);
    assert.equal(nonMemberAssign.body.error.code, 'VALIDATION_ERROR');

    const badEnum = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        title: 'Bad enum test',
        status: 'invalid_status',
        priority: 'extreme',
      });
    assert.equal(badEnum.status, 400);
    assert.equal(badEnum.body.error.details.length, 2);
  });

  it('ignores client-supplied reporter ID on issue creation', async () => {
    const res = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({
        title: 'Spoof reporter check',
        reporter: outsider.user.id,
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.issue.reporter.email, member.user.email);
  });
});
