import StudentPlatform from "./student/StudentPlatform.jsx";

export default function Dashboard(props) {
  if (props.user?.role === "student") {
    const { onSubscriptionChange, ...restProps } = props;
    return <StudentPlatform {...restProps} />;
  }
  return null;
}
