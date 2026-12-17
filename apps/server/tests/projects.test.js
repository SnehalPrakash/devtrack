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

describe('Projects & Authorization API', () => {
  let owner;
  let member;
  let outsider;

  before(async () => {
    await connectTestDB();
  });

  beforeEach(async () => {
    await clearDatabase();
    owner = await registerAndLogin(app, { name: 'Owner', email: 'owner@example.com' });
    member = await registerAndLogin(app, { name: 'Member', email: 'member@example.com' });
    outsider = await registerAndLogin(app, { name: 'Outsider', email: 'outsider@example.com' });
  });

  after(async () => {
    await teardownTestDB();
  });

  it('creates a project, enforces unique key (409), and scopes project listing to members', async () => {
    const created = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Core API', key: 'core', description: 'Backend tracker' });

    assert.equal(created.status, 201);
    assert.equal(created.body.data.project.key, 'CORE');
    assert.equal(created.body.data.project.members.length, 1);

    const duplicate = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${member.token}`)
      .send({ name: 'Duplicate', key: 'CORE' });
    assert.equal(duplicate.status, 409);

    const outsiderList = await request(app)
      .get('/api/projects')
      .set('Authorization', `Bearer ${outsider.token}`);
    assert.equal(outsiderList.status, 200);
    assert.equal(outsiderList.body.data.projects.length, 0);
  });

  it('enforces project membership on read and owner-only permissions on update/members/delete', async () => {
    const created = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Platform', key: 'PLT' });
    const projectId = created.body.data.project.id;

    // Non-member cannot read project
    const nonMemberRead = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${outsider.token}`);
    assert.equal(nonMemberRead.status, 403);

    // Non-owner cannot add members
    const nonOwnerAdd = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ email: outsider.user.email });
    assert.equal(nonOwnerAdd.status, 403);

    // Owner adds member
    const added = await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ email: member.user.email });
    assert.equal(added.status, 200);
    assert.equal(added.body.data.project.members.length, 2);

    // Member can now read project, but cannot update or delete it
    const memberRead = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(memberRead.status, 200);

    const memberUpdate = await request(app)
      .patch(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ name: 'Hacked Name' });
    assert.equal(memberUpdate.status, 403);

    const memberDelete = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(memberDelete.status, 403);

    // Owner cannot remove self
    const removeOwner = await request(app)
      .delete(`/api/projects/${projectId}/members/${owner.user.id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(removeOwner.status, 400);

    // Owner removes member, then member loses access
    const removeMember = await request(app)
      .delete(`/api/projects/${projectId}/members/${member.user.id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(removeMember.status, 200);

    const removedRead = await request(app)
      .get(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${member.token}`);
    assert.equal(removedRead.status, 403);
  });

  it('rejects malformed project IDs with 400 and missing project IDs with 404', async () => {
    const badId = await request(app)
      .get('/api/projects/not-a-valid-object-id')
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(badId.status, 400);

    const missingId = await request(app)
      .get('/api/projects/507f1f77bcf86cd799439011')
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(missingId.status, 404);
  });

  it('ignores client-supplied owner spoofing, unassigns removed members, and cascades delete', async () => {
    const created = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Secure App', key: 'SEC', owner: outsider.user.id });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.project.owner.email, owner.user.email);

    const projectId = created.body.data.project.id;
    await request(app)
      .post(`/api/projects/${projectId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ email: member.user.email });

    const issueRes = await request(app)
      .post(`/api/projects/${projectId}/issues`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ title: 'Assigned to member', assigneeId: member.user.id });
    const issueId = issueRes.body.data.issue.id;

    // Removing member clears their issue assignments
    const remRes = await request(app)
      .delete(`/api/projects/${projectId}/members/${member.user.id}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(remRes.status, 200);

    const issueAfterRemove = await request(app)
      .get(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(issueAfterRemove.status, 200);
    assert.equal(issueAfterRemove.body.data.issue.assignee, null);

    // Deleting project removes its issues
    const delRes = await request(app)
      .delete(`/api/projects/${projectId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(delRes.status, 200);

    const issueAfterDelete = await request(app)
      .get(`/api/issues/${issueId}`)
      .set('Authorization', `Bearer ${owner.token}`);
    assert.equal(issueAfterDelete.status, 404);
  });
});
