import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function checkAuth(env, request = fetch) {
  const { PUBLIC_ORIGIN: origin, SUPABASE_URL: base, SUPABASE_PUBLISHABLE_KEY: key } = env;
  const absent = ['PUBLIC_ORIGIN', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY'].filter(
    (name) => !env[name],
  );
  if (absent.length) return { issues: ['Thiếu ' + absent.join(', ')] };
  let app, project;
  try {
    app = new URL(origin);
    project = new URL(base);
  } catch {
    return { issues: ['Kiểm tra PUBLIC_ORIGIN và SUPABASE_URL.'] };
  }
  if (
    app.origin !== origin ||
    !(app.protocol === 'https:' || (app.protocol === 'http:' && app.hostname === 'localhost'))
  )
    return { issues: ['PUBLIC_ORIGIN phải là gốc HTTPS hoặc http://localhost kèm cổng.'] };
  if (
    project.origin !== base.replace(/\/$/, '') ||
    project.protocol !== 'https:' ||
    !key.startsWith('sb_publishable_') ||
    key.includes('REPLACE_ME')
  )
    return { issues: ['Kiểm tra URL dự án và khóa publishable. Không dùng service_role.'] };
  const settings = await request(project.origin + '/auth/v1/settings', {
    headers: { apikey: key },
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  if (!settings.ok)
    return {
      issues: [
        'Supabase Auth trả HTTP ' + settings.status + '. Kiểm tra dự án và khóa publishable.',
      ],
    };
  const data = await settings.json(),
    issues = [];
  if (!data.external?.email) issues.push('Bật Email trong Supabase Auth.');
  if (data.mailer_autoconfirm !== false)
    issues.push('Kiểm tra và bật Confirm email để xác minh địa chỉ trước khi đăng nhập.');
  if (data.disable_signup) issues.push('Dự án đang chặn học viên mới đăng ký.');
  if (env.MEW_GOOGLE_AUTH === '0' || !data.external?.google)
    issues.push('Bật Google trong Supabase Auth và MEW_GOOGLE_AUTH=1.');
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(env.MEW_ADMIN_NAMESPACE || ''))
    issues.push('Cần mã tài khoản quản trị đã xác minh trong MEW_ADMIN_NAMESPACE.');
  return {
    issues,
    googleCallback: project.origin + '/auth/v1/callback',
    appCallback: origin + '/auth/callback',
  };
}
if (fileURLToPath(import.meta.url) === resolve(process.argv[1] || '')) {
  try {
    const result = await checkAuth(process.env);
    if (result.appCallback)
      console.log(
        'Google → Supabase',
        result.googleCallback,
        '\nSupabase → MEW',
        result.appCallback,
      );
    if (result.issues.length) {
      for (const issue of result.issues) console.error(issue);
      process.exitCode = 1;
    } else
      console.log(
        'Đã kiểm tra cài đặt công khai. Cần đăng nhập Google, nhận thư và đổi mật khẩu thử để xác nhận cấu hình thực tế.',
      );
  } catch {
    console.error('Chưa đọc được cài đặt Supabase. Kiểm tra kết nối và URL dự án.');
    process.exitCode = 1;
  }
}
