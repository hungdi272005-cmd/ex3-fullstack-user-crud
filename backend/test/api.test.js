import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import User from '../src/models/User.js';

test('HTTP API contract and Swagger UI work without an Atlas connection', async () => {
  const original = {
    find: User.find,
    countDocuments: User.countDocuments,
    create: User.create,
    findByIdAndUpdate: User.findByIdAndUpdate,
    findByIdAndDelete: User.findByIdAndDelete
  };
  const server = await new Promise((resolve) => {
    const running = app.listen(0, '127.0.0.1', () => resolve(running));
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const id = '507f1f77bcf86cd799439011';
  const user = { _id: id, name: 'Nguyễn Văn A', age: 20, email: 'a@example.com' };
  const request = async (path, options) => {
    const response = await fetch(`${base}${path}`, options);
    return { status: response.status, body: await response.json() };
  };

  try {
    let receivedFilter;
    const query = {
      sort() { return this; },
      skip() { return this; },
      limit() { return this; },
      async lean() { return [user]; }
    };
    User.find = (filter) => { receivedFilter = filter; return query; };
    User.countDocuments = async () => 1;
    User.create = async (input) => ({ _id: id, ...input });
    User.findByIdAndUpdate = async (userId, update, options) => {
      assert.equal(userId, id);
      assert.deepEqual(options, { new: true, runValidators: true });
      return { ...user, ...update.$set };
    };
    User.findByIdAndDelete = async () => user;

    const list = await request('/api/users?page=1&limit=3&search=a.b');
    assert.equal(list.status, 200);
    assert.equal(list.body.total, 1);
    assert.equal(list.body.limit, 3);
    assert.equal(list.body.data[0]._id, id);
    assert.equal(receivedFilter.$or[0].name.$regex, 'a\\.b');

    const invalidPage = await request('/api/users?page=0');
    assert.equal(invalidPage.status, 400);

    const created = await request('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: ' Nguyễn Văn A ', age: 20, email: 'a@example.com' })
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.name, 'Nguyễn Văn A');

    const badAge = await request('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Nguyễn Văn A', age: -5, email: 'b@example.com' })
    });
    assert.equal(badAge.status, 400);

    const malformedJson = await request('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{'
    });
    assert.equal(malformedJson.status, 400);

    User.create = async () => { const error = new Error('duplicate'); error.code = 11000; throw error; };
    const duplicate = await request('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Nguyễn Văn A', age: 20, email: 'a@example.com' })
    });
    assert.equal(duplicate.status, 409);

    const updated = await request(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ age: 21 })
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.age, 21);

    const badId = await request('/api/users/not-an-id', { method: 'DELETE' });
    assert.equal(badId.status, 400);

    const removed = await request(`/api/users/${id}`, { method: 'DELETE' });
    assert.equal(removed.status, 200);
    User.findByIdAndDelete = async () => null;
    const missing = await request(`/api/users/${id}`, { method: 'DELETE' });
    assert.equal(missing.status, 404);

    const spec = await request('/api-docs.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.body.openapi, '3.0.3');
    assert.ok(spec.body.paths['/api/users/{id}'].put);
    const home = await fetch(base);
    assert.equal(home.status, 200);
    assert.match(await home.text(), /Quản lý người dùng \| Ex3 FullStack/);
    const frontendScript = await fetch(`${base}/app.jsx`);
    assert.equal(frontendScript.status, 200);
    assert.match(await frontendScript.text(), /function App\(\)/);
    const styles = await fetch(`${base}/styles.css`);
    assert.equal(styles.status, 200);
    assert.match(await styles.text(), /\.modal-overlay/);
    const docs = await fetch(`${base}/api-docs/`);
    assert.equal(docs.status, 200);
    assert.match(await docs.text(), /Swagger UI/);
  } finally {
    Object.assign(User, original);
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Mongoose schema validates required name, age and email offline', async () => {
  await assert.rejects(new User({ name: 'A', age: -1, email: 'bad' }).validate(), (error) => {
    assert.ok(error.errors.name);
    assert.ok(error.errors.age);
    assert.ok(error.errors.email);
    return true;
  });
});
