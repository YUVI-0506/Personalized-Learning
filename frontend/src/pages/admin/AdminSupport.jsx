import { useState } from "react";

import { APanel, ATable, StatusBadge, TabBar } from "./shared.jsx";

const TABS = [
  { id: "feedback", label: "Feedback" },
  { id: "complaints", label: "Complaint Management" },
];

export default function AdminSupport({ admin }) {
  const [tab, setTab] = useState("feedback");

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "feedback" && (
        <APanel title="User Feedback" subtitle="Platform satisfaction">
          <ATable
            columns={[
              { key: "user", label: "User" },
              { key: "rating", label: "Rating", render: (row) => `${row.rating}/5` },
              { key: "message", label: "Message" },
              { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            rows={admin.feedback}
          />
        </APanel>
      )}

      {tab === "complaints" && (
        <APanel title="Complaint Management" subtitle="Support tickets">
          <ATable
            columns={[
              { key: "id", label: "Ticket" },
              { key: "user", label: "User" },
              { key: "subject", label: "Subject" },
              { key: "priority", label: "Priority" },
              { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
            ]}
            rows={admin.complaints}
          />
        </APanel>
      )}
    </div>
  );
}
