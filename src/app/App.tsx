import { complianceModule } from '../modules/compliance';
import { identityAccessModule } from '../modules/identity-access';
import { referenceModule } from '../modules/reference';
import { appInfo } from '../shared/lib';

const modules = [identityAccessModule, referenceModule, complianceModule];

/** F0 skeleton shell. Real shell, router and theme arrive in F1/F2. */
export function App() {
  return (
    <main className="app-shell">
      <h1>{appInfo.title}</h1>
      <p>اسکلت فرانت (قدم F0) — ماژول‌های فاز ۰:</p>
      <ul>
        {modules.map((m) => (
          <li key={m.key}>{m.titleFa}</li>
        ))}
      </ul>
    </main>
  );
}
