import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

function memoryStorage() {
    const entries = new Map();
    return {
        getItem: (key) => entries.get(key) || null,
        setItem: (key, value) => entries.set(key, String(value)),
        removeItem: (key) => entries.delete(key)
    };
}
globalThis.localStorage = memoryStorage();
globalThis.sessionStorage = memoryStorage();
let server;
let auth;
let safeRedirect;
before(async () => {
    server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
    ({ auth, safeRedirect } = await server.ssrLoadModule('/src/features/auth/model/auth.js'));
});
after(async () => {
    await server.close();
});

test('sign-in rejects incorrect credentials and logout clears the session', async () => {
    await assert.rejects(auth.login('admin@evergreen.school', 'wrong-password'), /incorrect/);
    await auth.login('admin@evergreen.school', 'Evergreen2026!');
    assert.equal(auth.user.value.role, 'admin');
    auth.logout();
    assert.equal(auth.isAuthenticated.value, false);
    assert.equal(sessionStorage.getItem('evergreen-auth-session'), null);
});

test('teacher registration requires verification and cannot elevate role', async () => {
    const flow = await auth.register({
        name: 'Test Teacher',
        email: 'test.teacher@example.test',
        password: 'Sample2026!'
    });
    await assert.rejects(auth.login('test.teacher@example.test', 'Sample2026!'), /Verify/);
    auth.verify(flow.token);
    assert.throws(() => auth.verify(flow.token), /invalid or expired/);
    await auth.login('test.teacher@example.test', 'Sample2026!');
    assert.equal(typeof auth.switchDemoRole, 'undefined');
    assert.equal(auth.user.value.role, 'teacher');
    assert.equal(auth.user.value.name, 'Test Teacher');
    assert.equal(auth.user.value.isDemo, false);
    auth.logout();
});

test('password reset updates credentials and consumes the reset token', async () => {
    auth.requestReset('test.teacher@example.test');
    const flow = auth.flow();
    await auth.resetPassword(flow.token, 'Changed2026!');
    await assert.rejects(auth.resetPassword(flow.token, 'Another2026!'), /invalid or expired/);
    await assert.rejects(auth.login('test.teacher@example.test', 'Sample2026!'), /incorrect/);
    await auth.login('test.teacher@example.test', 'Changed2026!');
    assert.equal(auth.isAuthenticated.value, true);
    auth.logout();
});

test('profile edits persist without changing role or classroom identity', async () => {
    await auth.login('test.teacher@example.test', 'Changed2026!');
    auth.updateProfile({
        name: 'Teacher Display Name',
        phone: '024 555 0199',
        bio: 'Class teacher'
    });
    assert.equal(auth.user.value.name, 'Teacher Display Name');
    assert.equal(auth.user.value.role, 'teacher');
    assert.equal(auth.user.value.teacherIdentity, 'Test Teacher');
    auth.logout();
    await auth.login('test.teacher@example.test', 'Changed2026!');
    assert.equal(auth.user.value.name, 'Teacher Display Name');
    assert.equal(auth.profile().phone, '024 555 0199');
    assert.equal(auth.user.value.teacherIdentity, 'Test Teacher');
    auth.logout();
});

test('expired recovery tokens cannot be used', async () => {
    auth.requestReset('test.teacher@example.test');
    const flow = auth.flow();
    sessionStorage.setItem(
        'evergreen-demo-auth-flow',
        JSON.stringify({ ...flow, expires: Date.now() - 1 })
    );
    await assert.rejects(auth.resetPassword(flow.token, 'Changed2026!'), /invalid or expired/);
});

test('post-login redirects stay within the workspace', () => {
    assert.equal(safeRedirect('//example.com'), '/dashboard');
    assert.equal(safeRedirect('https://example.com'), '/dashboard');
    assert.equal(safeRedirect('/auth/login'), '/dashboard');
    assert.equal(safeRedirect('/academics/classrooms'), '/academics/classrooms');
});

test('notifications are role-filtered and read state is isolated by account', async () => {
    const { useNotifications } = await server.ssrLoadModule(
        '/src/features/notifications/model/notifications.js'
    );
    const inbox = useNotifications();
    await auth.login('admin@evergreen.school', 'Evergreen2026!');
    assert.ok(inbox.items.value.some((item) => item.category === 'Finance'));
    inbox.setRead('notice-assets');
    assert.equal(inbox.items.value.find((item) => item.id === 'notice-assets').read, true);
    auth.logout();
    await auth.login('teacher@evergreen.school', 'Teach2026!');
    assert.equal(
        inbox.items.value.some((item) => item.category === 'Finance'),
        false
    );
    assert.equal(inbox.items.value.find((item) => item.id === 'notice-assets').read, false);
    inbox.markAllRead();
    assert.equal(inbox.unreadCount.value, 0);
    auth.logout();
    await auth.login('admin@evergreen.school', 'Evergreen2026!');
    assert.equal(inbox.items.value.find((item) => item.id === 'notice-assets').read, true);
    assert.ok(inbox.unreadCount.value > 0);
    auth.logout();
});
