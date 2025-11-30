import JudgeDashboard from "../components/ui/JudgeDashboard";

export default function JudgeDashboardPage({ logs }) {
  return (
    <div style={{ height: "100vh" }}>
      <JudgeDashboard logs={logs} />
    </div>
  );
}
