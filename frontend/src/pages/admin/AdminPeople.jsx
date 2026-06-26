import { useState } from "react";

import { APanel, ATable, ExportButtons, TabBar, exportToCsv, exportToPrintPdf } from "./shared.jsx";

const TABS = [
  { id: "students", label: "Students" },
  { id: "faculty", label: "Faculty" },
  { id: "roles", label: "Role Management" },
  { id: "permissions", label: "Permissions" },
];

export default function AdminPeople({ admin }) {
  const [tab, setTab] = useState("students");

  const studentColumns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "semester", label: "Semester" },
  ];
  const facultyColumns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "department", label: "Department" },
    { key: "designation", label: "Designation" },
    { key: "specialization", label: "Specialization" },
  ];

  return (
    <div>
      <TabBar tabs={TABS} active={tab} onChange={setTab} />

      {tab === "students" && (
        <APanel
          title="Student Directory"
          subtitle="All enrolled students"
          action={
            <ExportButtons
              label="Students"
              onExcel={() => exportToCsv("students.csv", admin.students, studentColumns)}
              onPdf={() => exportToPrintPdf("Student Directory", "admin-students-table")}
            />
          }
        >
          <div id="admin-students-table">
            <ATable columns={studentColumns} rows={admin.students} />
          </div>
        </APanel>
      )}

      {tab === "faculty" && (
        <APanel title="Faculty Directory" subtitle="Teaching staff">
          <ATable columns={facultyColumns} rows={admin.faculty} />
        </APanel>
      )}

      {tab === "roles" && (
        <APanel title="Role Management" subtitle="RBAC overview">
          <ATable
            columns={[
              { key: "role", label: "Role" },
              { key: "users", label: "Users" },
              { key: "permissions", label: "Permissions", render: (row) => (row.permissions || []).join(", ") },
            ]}
            rows={admin.roles}
          />
        </APanel>
      )}

      {tab === "permissions" && (
        <APanel title="Permission Matrix" subtitle="Access control">
          <ATable
            columns={[
              { key: "key", label: "Key" },
              { key: "label", label: "Permission" },
              { key: "roles", label: "Granted To", render: (row) => (row.roles || []).join(", ") },
            ]}
            rows={admin.permissions}
          />
        </APanel>
      )}
    </div>
  );
}
