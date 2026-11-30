/** Page transition. Scoped to the redesigned pages so the protected ones behave exactly as before. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
