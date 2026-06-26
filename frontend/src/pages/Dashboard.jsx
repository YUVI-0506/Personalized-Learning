import StudentPlatform from "./student/StudentPlatform.jsx";

export default function Dashboard(props) {
  if (props.user?.role === "student") {
    return <StudentPlatform {...props} />;
  }
  return null;
}
